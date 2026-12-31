/**
 * Production UI-Recordable E2E Test: FSRS-6 200-Card Deck + 100+ Studied Cards + Browse Sorted by Due Date (Web)
 *
 * Targets REAL production Firebase + Supabase (zero mocked routes):
 *   1. Creates a disposable Premium prod user (via `e2e_grant_test_premium_v1`).
 *   2. Adds a brand-new 200-card deck through the real Web UI (Add a deck -> AI & Import -> CSV / Spreadsheet).
 *   3. Opens Deck Settings -> verifies SM-2 General is default -> activates FSRS-6 (Adaptive) (`presetId = 3`),
 *      sets New cards per day = 100, turns off checkpoints, and saves to real prod Supabase.
 *   4. Studies 100 unique NEW cards + 10 returning LEARNING cards (110 UI reviews) across all 4 FSRS-6 ratings
 *      and verifies live FSRS-6 button preview intervals (AGAIN=1m, GOOD=10m, EASY=8d).
 *   5. Flushes reviews to real prod `bulk_sync` (`upsert_user_card_state_v4`) and audits ALL 200 cards directly
 *      in prod Postgres (`get_deck_study_bundle_v2`) against independent FSRS-6 reference replay.
 *   6. Opens Browse Cards -> Filter & Sort -> Review Date (farthest future first) and scrolls smoothly through
 *      every due tier ("In 8 days", "Tomorrow", "Today", untouched NEW #101+) for UI video inspection.
 *   7. Always deletes the disposable prod deck & account in `finally`.
 */
import { test, expect } from '@playwright/test';
// @ts-expect-error JS scheduler module has no separate .d.ts
import { parseFsrs6Config, scheduleFsrs6 } from '../src/study/fsrs6.js';
import {
  createDisposableProdUser,
  fetchStudyBundleV2Prod,
  fetchUserDeckProd,
  signInWebProd,
} from './support/prod-e2e-helpers';

const TOTAL_CARDS = 200;
const TARGET_UNIQUE_STUDIED = 100;
const EXTRA_LEARNING_REVIEWS = 10;

interface RecordedReview {
  cardNum: number;
  ease: 'AGAIN' | 'HARD' | 'GOOD' | 'EASY';
  reviewedAt: string;
}

test.describe.configure({ mode: 'serial' });
test.setTimeout(360_000);

test('Prod FSRS-6 Web E2E: add 200-card deck, enable FSRS-6, study 100+ cards, audit prod DB & browse sorted by due', async ({ page }) => {
  test.skip(
    process.env.E2E_FSRS6_200_PROD !== '1' && process.env.E2E_RELEASE_PROD !== '1',
    'Production FSRS-6 200-card E2E only; run with E2E_FSRS6_200_PROD=1.',
  );

  const user = await createDisposableProdUser({
    prefix: 'fsrs6-200-web',
    name: 'FSRS6 200 Web',
    requirePremium: true,
  });

  try {
    await signInWebProd(page, user, 'light');

    // 1. Add a brand-new 200-card deck through the real Web UI (CSV / Spreadsheet)
    await page.getByRole('button', { name: /Add a deck/i }).first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await dialog.locator('button.option.magic').click();
    await dialog.locator('button.magic-row', { hasText: /CSV \/ Spreadsheet/i }).click();

    const tsvLines: string[] = [];
    for (let i = 1; i <= TOTAL_CARDS; i += 1) {
      const num = String(i).padStart(3, '0');
      tsvLines.push(`FSRS Card #${num}: Term ${num}\tDefinition for FSRS Card #${num}`);
    }
    await dialog.locator('textarea').fill(tsvLines.join('\n'));
    await expect(dialog.locator('.preview-count')).toContainText('200 cards found', { timeout: 15_000 });
    await dialog.locator('button.primary-btn').click();

    await expect(dialog.getByRole('heading', { name: /Select a tag/i })).toBeVisible({ timeout: 15_000 });
    await dialog.getByRole('option', { name: 'Biology' }).click();
    await dialog.locator('button.primary-btn').click();

    await expect(page).toHaveURL(/\/decks\/[0-9a-f-]+$/i, { timeout: 60_000 });
    const deckId = page.url().split('/decks/')[1].split(/[/?#]/)[0];
    expect(deckId).toMatch(/^[0-9a-f-]{36}$/i);
    user.deckIds.push(deckId);

    // Confirm all 200 cards exist in real prod Postgres
    await expect
      .poll(async () => (await fetchStudyBundleV2Prod(user.sbHeaders, deckId)).length, {
        timeout: 30_000,
        intervals: [500, 1000],
      })
      .toBe(TOTAL_CARDS);

    // 2. Open Deck Settings -> verify SM-2 General is default -> activate FSRS-6 (Adaptive)
    await page.locator('button[aria-label="Settings"]').first().click();
    const settingsDialog = page.locator('.settings-root');
    await expect(settingsDialog).toBeVisible({ timeout: 15_000 });

    await settingsDialog.locator('input.name-input').fill('FSRS-6 200-Card Mastery');
    const presetTrigger = settingsDialog.locator('button.preset-card');
    await expect(presetTrigger).toContainText('General Spaced Repetition');
    await presetTrigger.click();

    const fsrsOption = settingsDialog.locator('label.preset-option', { hasText: 'FSRS-6 (Adaptive)' });
    await expect(fsrsOption).toBeVisible({ timeout: 10_000 });
    await fsrsOption.click();
    await expect(presetTrigger).toContainText('FSRS-6 (Adaptive)');

    await settingsDialog.locator('input.daily-input').fill(String(TARGET_UNIQUE_STUDIED));
    const checkpointsSwitch = settingsDialog.locator('button[aria-labelledby="deck-settings-showCheckpoints"]');
    if ((await checkpointsSwitch.getAttribute('aria-checked')) === 'true') {
      await checkpointsSwitch.click();
    }
    await settingsDialog.locator('button.save-button').click();
    await expect(settingsDialog).toBeHidden({ timeout: 15_000 });

    // Confirm prod deck_versions.extra_config persisted presetId=3, scheduler='fsrs6', newCardsPerDay=100
    const prodDeck = await fetchUserDeckProd(user.sbHeaders, deckId);
    const savedExtra = (prodDeck?.extra_config || {}) as Record<string, unknown>;
    expect(Number(savedExtra.presetId)).toBe(3);
    expect(savedExtra.scheduler).toBe('fsrs6');
    expect(Number(savedExtra.newCardsPerDay)).toBe(TARGET_UNIQUE_STUDIED);

    // 3. Start Normal Study session
    await page.getByRole('button', { name: /^Study$/i }).click();
    const studyModeDialog = page.getByRole('dialog');
    await expect(studyModeDialog).toBeVisible({ timeout: 10_000 });
    await studyModeDialog.locator('button.option-wrap', { hasText: /Study smarter/i }).click();

    await expect(page).toHaveURL(new RegExp(`/decks/${deckId}/study`), { timeout: 20_000 });
    const cardFrame = page.locator('iframe.card-frame');
    await expect(cardFrame).toBeVisible({ timeout: 20_000 });

    // 4. Study 100 unique NEW cards + 10 returning LEARNING cards (110 real UI reviews)
    const seenCardNumbers = new Set<number>();
    const recordedReviews: RecordedReview[] = [];
    let extraLearningCount = 0;
    let verifiedFirstCardFSRSPreviews = false;

    const totalReviewsToRun = TARGET_UNIQUE_STUDIED + EXTRA_LEARNING_REVIEWS;
    const showAnswerBtn = page.locator('button.show-answer');

    for (let reviewIdx = 0; reviewIdx < totalReviewsToRun; reviewIdx += 1) {
      await expect(showAnswerBtn).toBeVisible({ timeout: 20_000 });
      const srcdoc = (await cardFrame.getAttribute('srcdoc')) || '';
      const match = srcdoc.match(/FSRS Card #(\d{3})/);
      expect(match, `Expected FSRS Card #NNN in card frame at review ${reviewIdx}`).toBeTruthy();
      const cardNum = Number(match![1]);

      await showAnswerBtn.click();
      await expect(page.locator('.grades')).toBeVisible({ timeout: 10_000 });

      if (!verifiedFirstCardFSRSPreviews) {
        const intervalTexts = await page.locator('.grades .grade-col .interval').allTextContents();
        expect(intervalTexts[0].trim()).toMatch(/^1\s*min/i);
        expect(intervalTexts[2].trim()).toMatch(/^10\s*min/i);
        expect(intervalTexts[3].trim()).toMatch(/^8\s*day/i);
        verifiedFirstCardFSRSPreviews = true;
      }

      let ratingClass: 'again' | 'hard' | 'good' | 'easy';
      if (!seenCardNumbers.has(cardNum)) {
        seenCardNumbers.add(cardNum);
        if (cardNum <= 35) ratingClass = 'easy';
        else if (cardNum <= 60) ratingClass = 'good';
        else if (cardNum <= 80) ratingClass = 'hard';
        else ratingClass = 'again';
      } else {
        ratingClass = extraLearningCount < 5 ? 'easy' : 'good';
        extraLearningCount += 1;
      }

      const easeMap = { again: 'AGAIN', hard: 'HARD', good: 'GOOD', easy: 'EASY' } as const;
      recordedReviews.push({ cardNum, ease: easeMap[ratingClass], reviewedAt: new Date().toISOString() });
      await page.locator(`button.grade.${ratingClass}`).click();
    }

    expect(seenCardNumbers.size).toBe(TARGET_UNIQUE_STUDIED);
    expect(extraLearningCount).toBe(EXTRA_LEARNING_REVIEWS);

    // Close study session and wait for the serial reviewSync queue to drain all 110 real prod bulk_sync calls
    await page.locator('button.study-close').click();
    await expect(page).toHaveURL(new RegExp(`/decks/${deckId}$`), { timeout: 180_000 });

    // Wait until all 100 studied cards (with 110 total reviews) are persisted in real prod Postgres
    let prodRows = await fetchStudyBundleV2Prod(user.sbHeaders, deckId);
    await expect
      .poll(
        async () => {
          prodRows = await fetchStudyBundleV2Prod(user.sbHeaders, deckId);
          const studied = prodRows.filter((r) => r.state !== 'NEW' && r.fsrs_stability != null && r.fsrs_difficulty != null);
          const totalReviews = prodRows.reduce((sum, r) => sum + Number(r.review_count || 0), 0);
          return { studiedCount: studied.length, totalReviews };
        },
        { timeout: 180_000, intervals: [1500, 2000, 2500] },
      )
      .toEqual({ studiedCount: TARGET_UNIQUE_STUDIED, totalReviews: totalReviewsToRun });

    await page.reload();
    await expect(page.locator('.hero .sub')).toContainText('100 of 200 cards studied', { timeout: 20_000 });

    // 5. Exhaustive verification of EVERY SINGLE ONE OF THE 200 CARDS in real prod Postgres
    const fsrsCfg = { isFsrs6: true, fsrsConfig: parseFsrs6Config(savedExtra, {}) };
    const reviewsByCardNum = new Map<number, RecordedReview[]>();
    for (const r of recordedReviews) {
      const list = reviewsByCardNum.get(r.cardNum) || [];
      list.push(r);
      reviewsByCardNum.set(r.cardNum, list);
    }

    let studiedAudited = 0;
    let untouchedAudited = 0;
    const slotBuckets = new Map<string, number>();

    for (const row of prodRows) {
      const m = row.question.match(/FSRS Card #(\d{3})/);
      expect(m, `Unexpected card question: ${row.question}`).toBeTruthy();
      const cardNum = Number(m![1]);
      const logs = reviewsByCardNum.get(cardNum) || [];

      if (logs.length === 0) {
        expect(row.state ?? 'NEW', `Card #${cardNum} untouched state`).toBe('NEW');
        expect(Number(row.review_count || 0), `Card #${cardNum} untouched review_count`).toBe(0);
        expect(row.due_date, `Card #${cardNum} untouched due_date`).toBeNull();
        expect(row.fsrs_stability, `Card #${cardNum} untouched fsrs_stability`).toBeNull();
        expect(row.fsrs_difficulty, `Card #${cardNum} untouched fsrs_difficulty`).toBeNull();
        expect(row.fsrs_step, `Card #${cardNum} untouched fsrs_step`).toBeNull();
        expect(Number(row.interval_secs || 0), `Card #${cardNum} untouched interval_secs`).toBe(0);
        untouchedAudited += 1;
        continue;
      }

      let expected = {
        state: 'NEW',
        intervalSecs: 0,
        easeFactor: 2500,
        lapseCount: 0,
        reviewCount: 0,
        fsrsStability: null as number | null,
        fsrsDifficulty: null as number | null,
        fsrsStep: null as number | null,
        lastReviewedAt: null as string | null,
        dueDate: null as Date | null,
      };
      for (const log of logs) {
        expected = scheduleFsrs6(expected, log.ease, fsrsCfg, new Date(log.reviewedAt));
      }

      expect(row.state, `Card #${cardNum} state`).toBe(expected.state);
      expect(Number(row.interval_secs), `Card #${cardNum} interval_secs`).toBe(expected.intervalSecs);
      expect(row.fsrs_step, `Card #${cardNum} fsrs_step`).toBe(expected.fsrsStep);
      expect(Number(row.ease_factor), `Card #${cardNum} ease_factor`).toBe(expected.easeFactor);
      expect(Number(row.lapse_count), `Card #${cardNum} lapse_count`).toBe(expected.lapseCount);
      expect(Number(row.review_count), `Card #${cardNum} review_count`).toBe(logs.length);
      expect(Math.abs(Number(row.fsrs_stability) - Number(expected.fsrsStability)), `Card #${cardNum} stability`).toBeLessThan(1e-4);
      expect(Math.abs(Number(row.fsrs_difficulty) - Number(expected.fsrsDifficulty)), `Card #${cardNum} difficulty`).toBeLessThan(1e-4);

      const actualDueMs = Date.parse(row.due_date || '');
      const actualLastRevMs = Date.parse(row.last_reviewed || '');
      expect(
        Math.abs((actualDueMs - actualLastRevMs) - expected.intervalSecs * 1000),
        `Card #${cardNum} due_date - last_reviewed drift`,
      ).toBeLessThanOrEqual(5_000);

      const bucketKey = `${row.state}:${Number(row.interval_secs)}s`;
      slotBuckets.set(bucketKey, (slotBuckets.get(bucketKey) || 0) + 1);
      studiedAudited += 1;
    }

    expect(studiedAudited).toBe(TARGET_UNIQUE_STUDIED);
    expect(untouchedAudited).toBe(TOTAL_CARDS - TARGET_UNIQUE_STUDIED);
    expect(slotBuckets.get('REVIEW:691200s')).toBe(35);
    expect(slotBuckets.get('REVIEW:86400s')).toBe(5);
    expect(slotBuckets.get('LEARNING:600s')).toBe(30);
    expect(slotBuckets.get('LEARNING:330s')).toBe(20);
    expect(slotBuckets.get('LEARNING:60s')).toBe(10);

    // 6. Browse Cards -> Filter & Sort -> Sort by Review Date (farthest future first) -> Scroll through due tiers
    const filtersBtn = page.locator('button.browse-filters');
    await filtersBtn.scrollIntoViewIfNeeded();
    await expect(filtersBtn).toBeVisible({ timeout: 10_000 });
    await filtersBtn.click();

    const filterDialog = page.locator('.browse-filter-dialog');
    await expect(filterDialog).toBeVisible({ timeout: 10_000 });
    await filterDialog.locator('select').selectOption('reviewDate');
    await page.waitForTimeout(400);
    await filterDialog.locator('button.filter-nav-action').click();
    await expect(filterDialog).toBeHidden({ timeout: 10_000 });

    const firstRow = page.locator('.card-rows .card-row').first();
    await expect(firstRow.locator('.card-tag.inDays')).toContainText(/In 8 days/i, { timeout: 15_000 });

    const showMoreBtn = page.locator('button.show-more');
    for (let pageClick = 0; pageClick < 2; pageClick += 1) {
      if (await showMoreBtn.isVisible()) {
        await showMoreBtn.scrollIntoViewIfNeeded();
        await showMoreBtn.click();
        await expect
          .poll(() => page.locator('.card-rows .card-row').count(), { timeout: 15_000 })
          .toBeGreaterThanOrEqual(pageClick === 0 ? 80 : 120);
      }
    }

    const allRows = page.locator('.card-rows .card-row');
    await expect(allRows.nth(0).locator('.card-tag.inDays')).toContainText(/In 8 days/i);
    await expect(allRows.nth(34).locator('.card-tag.inDays')).toContainText(/In 8 days/i);
    await expect(allRows.nth(35).locator('.card-tag.tomorrow')).toContainText(/Tomorrow/i);
    await expect(allRows.nth(39).locator('.card-tag.tomorrow')).toContainText(/Tomorrow/i);
    await expect(allRows.nth(40).locator('.card-tag.today')).toContainText(/Today/i);
    await expect(allRows.nth(99).locator('.card-tag.today')).toContainText(/Today/i);
    await expect(allRows.nth(100).locator('.card-tag.inDays, .card-tag.tomorrow, .card-tag.today')).toHaveCount(0);

    for (const idx of [0, 12, 26, 34, 38, 46, 65, 88, 102]) {
      await allRows.nth(idx).scrollIntoViewIfNeeded();
      await page.waitForTimeout(350);
    }
  } finally {
    await user.cleanup();
  }
});
