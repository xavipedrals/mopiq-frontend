/**
 * Production E2E: Filtered / Custom Study UI Flow (Web, Real Production Firebase + Supabase)
 *
 * Replaces the previously mocked `e2e/filtered-study.spec.ts` with a real production test:
 *   1. Creates a disposable Premium prod user + 4-card Postgres deck (`Cell Biology`, 3 with `hasImage: true`).
 *   2. Opens Study -> Custom study -> Choose your cards against real prod `custom_study_selection_v1`
 *      and `custom_study_cards_v2` (zero mocked routes).
 *   3. Filters to "Contains image" (3 matches), sets Custom limit = 2, starts filtered study.
 *   4. Grades Card 1 Again and Card 2 Good, verifies CustomStudyResults (2 cards, Retry (1), Good filter = 1, All = 2).
 *   5. Returns to Deck Detail and always deletes the disposable deck & account in `finally`.
 */
import { test, expect } from '@playwright/test';
import {
  createDisposableProdUser,
  seedPostgresDeckProd,
  signInWebProd,
  upsertCardStateViaBulkSyncProd,
} from './support/prod-e2e-helpers';

test.describe.configure({ mode: 'serial' });
test.setTimeout(180_000);

test('Prod Filtered Study E2E: configure filters + card limit, study filtered cards, filter results, and return to deck', async ({ page }) => {
  test.skip(
    process.env.E2E_FILTERED_STUDY_PROD !== '1' && process.env.E2E_RELEASE_PROD !== '1',
    'Production filtered study E2E only; run with E2E_FILTERED_STUDY_PROD=1.',
  );

  const user = await createDisposableProdUser({
    prefix: 'filtered-study-web',
    name: 'Filtered Study Web',
    requirePremium: true,
  });

  try {
    const seeded = await seedPostgresDeckProd(user, {
      name: 'Cell Biology',
      topic: 'biology',
      presetId: 0,
      newCardsPerDay: 50,
      showCheckpoints: false,
      cards: [
        { question: 'Mitosis stage with aligned chromosomes', answer: 'Metaphase', hasImage: true },
        { question: 'Powerhouse organelle of the cell', answer: 'Mitochondria', hasImage: true },
        { question: 'Site of protein synthesis', answer: 'Ribosome', hasImage: true },
        { question: 'Molecule that carries genetic instructions', answer: 'DNA', hasImage: false },
      ],
    });

    // Seed Card 1 as previously reviewed (AGAIN) so mixed states exist on prod
    const nowMs = Date.now();
    await upsertCardStateViaBulkSyncProd(user.sbHeaders, {
      deckId: seeded.deckId,
      cardId: seeded.cards[0].cardId,
      state: 'REVIEW',
      intervalSecs: 86400,
      easeFactor: 2300,
      lapseCount: 1,
      lastAnswerGiven: 'AGAIN',
      lastReviewedAt: new Date(nowMs - 86400_000).toISOString(),
      dueDate: new Date(nowMs + 86400_000).toISOString(),
    });

    const selectionRequests: Array<Record<string, unknown>> = [];
    let fetchedCustomCards = false;
    page.on('request', (req) => {
      if (req.url().includes('/rest/v1/rpc/custom_study_selection_v1') && req.method() === 'POST') {
        try {
          const body = req.postDataJSON() as Record<string, unknown>;
          if (body) selectionRequests.push(body);
        } catch {
          // ignore
        }
      }
      if (
        (req.url().includes('/rest/v1/rpc/custom_study_cards_v2') ||
          req.url().includes('/rest/v1/rpc/custom_study_cards_v1')) &&
        req.method() === 'POST'
      ) {
        fetchedCustomCards = true;
      }
    });

    await signInWebProd(page, user, 'light');
    await page.goto(`/decks/${seeded.deckId}`);
    await expect(page.getByRole('heading', { name: 'Cell Biology' })).toBeVisible({ timeout: 20_000 });

    // 1. Open Study mode picker -> Custom study
    await page.getByRole('button', { name: /^Study$/i }).click();
    const modeDialog = page.getByRole('dialog');
    await expect(modeDialog).toBeVisible({ timeout: 10_000 });
    await modeDialog.locator('button.option-wrap', { hasText: /Custom study/i }).click();

    // 2. Choose "Choose your cards"
    const setupDialog = page.locator('.custom-study-root');
    await expect(setupDialog).toBeVisible({ timeout: 10_000 });
    await setupDialog.locator('button.study-option', { hasText: /Choose your cards/i }).click();
    await expect(setupDialog.locator('.filter-count')).toContainText('4', { timeout: 15_000 });

    // 3. Filter to "Contains image" (3 matching cards) and set Custom limit = 2
    const containsImageRow = setupDialog.locator('label.filter-row', { hasText: /Contains image/i });
    await containsImageRow.locator('input[type="checkbox"]').check();
    await expect(setupDialog.locator('.filter-count')).toContainText('3', { timeout: 15_000 });

    const limitSelect = setupDialog.locator('select').last();
    await limitSelect.selectOption('custom');
    const limitInput = setupDialog.locator('input[type="number"]');
    await limitInput.fill('2');

    const startBtn = setupDialog.locator('button.filter-start');
    await expect(startBtn).toBeEnabled({ timeout: 10_000 });
    await expect(startBtn).toContainText('2');
    await startBtn.click();

    // 4. Verify navigation into real prod custom study session
    await expect(page).toHaveURL(new RegExp(`/decks/${seeded.deckId}/study\\?custom=`), { timeout: 20_000 });
    const includeCall = selectionRequests.find((r) => r.p_include_ids === true);
    expect(includeCall, 'Must request card IDs from prod custom_study_selection_v1').toBeTruthy();
    expect((includeCall?.p_filters as Record<string, unknown>)?.hasImage).toBe(true);
    expect(includeCall?.p_limit).toBe(2);
    await expect.poll(() => fetchedCustomCards, { timeout: 15_000 }).toBe(true);

    // 5. Study both filtered cards: Card 1 -> Again, Card 2 -> Good
    const studyFrame = page.locator('iframe.card-frame');
    await expect(studyFrame).toBeVisible({ timeout: 20_000 });

    await page.getByRole('button', { name: /Show answer/i }).click();
    await page.locator('button.grade.again').click();

    await expect(page.getByRole('button', { name: /Show answer/i })).toBeVisible({ timeout: 15_000 });
    await page.getByRole('button', { name: /Show answer/i }).click();
    await page.locator('button.grade.good').click();

    // 6. Verify CustomStudyResults renders both cards, grade filters work, and retry button shows 1 difficult card
    const results = page.locator('.custom-results-screen');
    await expect(results).toBeVisible({ timeout: 20_000 });
    await expect(results.locator('.result-card')).toHaveCount(2);
    await expect(results.locator('button.retry-button')).toContainText('(1)');

    await results.locator('.answer-filters button.good').click();
    await expect(results.locator('.result-card')).toHaveCount(1);

    await results.locator('.answer-filters button').first().click();
    await expect(results.locator('.result-card')).toHaveCount(2);

    await results.locator('button.done-button').click();
    await expect(page).toHaveURL(new RegExp(`/decks/${seeded.deckId}$`), { timeout: 15_000 });
  } finally {
    await user.cleanup();
  }
});
