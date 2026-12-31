/**
 * Production E2E Suite: FSRS-6 Transition Scenarios (Web, Real Production Firebase + Supabase)
 *
 * Zero mocked backends. Covers all 4 production transition scenarios on Web:
 *   1. Multi-Day / Overdue / Lapse-to-Leech UI Flow (5d review, 30d overdue boost, AGAIN -> RELEARNING, lapse #8).
 *   2. Mid-Deck Algorithm Switching Through Real UI (SM-2 -> FSRS-6 lazy seeding -> back to SM-2 clearing fsrs_*).
 *   3. Custom / Filtered Study UI E2E on an FSRS-6 Deck (real `custom_study_selection_v1` & `custom_study_cards_v2`).
 *   4. Legacy Shipping Client Interop Live Test (`bulk_sync` v80: FSRS-6 v4 write -> legacy v3 write clears fsrs_* -> FSRS-6 lazy re-seed).
 */
import { test, expect } from '@playwright/test';
// @ts-expect-error JS scheduler module has no separate .d.ts
import { parseFsrs6Config, scheduleFsrs6 } from '../src/study/fsrs6.js';
import {
  createDisposableProdUser,
  fetchStudyBundleV2Prod,
  fetchUserDeckProd,
  seedPostgresDeckProd,
  signInWebProd,
  upsertCardStateViaBulkSyncProd,
} from './support/prod-e2e-helpers';

test.describe.configure({ mode: 'serial' });
test.setTimeout(240_000);

function isEnabled() {
  return process.env.E2E_FSRS6_TRANSITION_PROD === '1' || process.env.E2E_RELEASE_PROD === '1';
}

test('Prod FSRS-6 Transition 1/4: Multi-Day Overdue boost, Lapse -> Relearning, and Leech lapse #8', async ({ page }) => {
  test.skip(!isEnabled(), 'Production FSRS-6 transition E2E only; run with E2E_FSRS6_TRANSITION_PROD=1.');

  const user = await createDisposableProdUser({
    prefix: 'fsrs6-multiday-web',
    name: 'FSRS6 MultiDay Web',
    requirePremium: true,
  });

  try {
    const seeded = await seedPostgresDeckProd(user, {
      name: 'FSRS-6 Multi-Day Overdue QA',
      topic: 'medicine',
      presetId: 3,
      newCardsPerDay: 50,
      showCheckpoints: false,
      cards: [
        { question: 'MD-OVERDUE-30D: Cranial nerve for vision', answer: 'Optic nerve (CN II)' },
        { question: 'MD-LAPSE-1: Main pacemaker of the heart', answer: 'Sinoatrial (SA) node' },
        { question: 'MD-LEECH-8: Functional unit of the kidney', answer: 'Nephron' },
      ],
    });

    const nowMs = Date.now();
    const DAY = 86_400_000;
    const overdueCard = seeded.cards[0];
    const lapseCard = seeded.cards[1];
    const leechCard = seeded.cards[2];

    // Seed realistic multi-day FSRS-6 states directly via prod bulk_sync (v80 -> upsert_user_card_state_v4)
    await upsertCardStateViaBulkSyncProd(user.sbHeaders, {
      deckId: seeded.deckId,
      cardId: overdueCard.cardId,
      state: 'REVIEW',
      intervalSecs: 5 * 86400,
      easeFactor: 2500,
      lapseCount: 0,
      lastAnswerGiven: 'GOOD',
      lastReviewedAt: new Date(nowMs - 35 * DAY).toISOString(),
      dueDate: new Date(nowMs - 30 * DAY).toISOString(), // 30 days overdue!
      fsrsStability: 5.0,
      fsrsDifficulty: 5.0,
      fsrsStep: null,
    });
    await upsertCardStateViaBulkSyncProd(user.sbHeaders, {
      deckId: seeded.deckId,
      cardId: lapseCard.cardId,
      state: 'REVIEW',
      intervalSecs: 5 * 86400,
      easeFactor: 2500,
      lapseCount: 0,
      lastAnswerGiven: 'GOOD',
      lastReviewedAt: new Date(nowMs - 5 * DAY).toISOString(),
      dueDate: new Date(nowMs - 3600_000).toISOString(),
      fsrsStability: 5.0,
      fsrsDifficulty: 5.0,
      fsrsStep: null,
    });
    await upsertCardStateViaBulkSyncProd(user.sbHeaders, {
      deckId: seeded.deckId,
      cardId: leechCard.cardId,
      state: 'REVIEW',
      intervalSecs: 10 * 86400,
      easeFactor: 2200,
      lapseCount: 7, // Next AGAIN hits lapse #8 (leech threshold)
      lastAnswerGiven: 'GOOD',
      lastReviewedAt: new Date(nowMs - 10 * DAY).toISOString(),
      dueDate: new Date(nowMs - 1800_000).toISOString(),
      fsrsStability: 10.0,
      fsrsDifficulty: 6.0,
      fsrsStep: null,
    });

    const prodDeck = await fetchUserDeckProd(user.sbHeaders, seeded.deckId);
    const fsrsCfg = { isFsrs6: true, fsrsConfig: parseFsrs6Config((prodDeck?.extra_config || {}) as Record<string, unknown>, {}) };
    const expectedOverdueGood = scheduleFsrs6(
      {
        state: 'REVIEW',
        intervalSecs: 5 * 86400,
        easeFactor: 2500,
        lapseCount: 0,
        fsrsStability: 5.0,
        fsrsDifficulty: 5.0,
        fsrsStep: null,
        lastReviewedAt: new Date(nowMs - 35 * DAY).toISOString(),
      },
      'GOOD',
      fsrsCfg,
      new Date(nowMs),
    );
    const expectedOverdueDays = Math.round(expectedOverdueGood.intervalSecs / 86400);
    // Overdue FSRS-6 boost: 35 days elapsed on S=5 gives > 25 days (well beyond 5*2.5=12.5d SM-2 without overdue boost)
    expect(expectedOverdueDays).toBeGreaterThanOrEqual(20);

    await signInWebProd(page, user, 'light');
    await page.goto(`/decks/${seeded.deckId}/study`);
    const frame = page.locator('iframe.card-frame');
    await expect(frame).toBeVisible({ timeout: 20_000 });

    const handled = new Set<string>();
    for (let step = 0; step < 6 && handled.size < 3; step += 1) {
      await expect(page.locator('button.show-answer')).toBeVisible({ timeout: 15_000 });
      const srcdoc = (await frame.getAttribute('srcdoc')) || '';
      await page.locator('button.show-answer').click();
      await expect(page.locator('.grades')).toBeVisible({ timeout: 10_000 });

      if (srcdoc.includes('MD-OVERDUE-30D') && !handled.has('overdue')) {
        const intervals = await page.locator('.grades .grade-col .interval').allTextContents();
        // GOOD preview must reflect FSRS-6's large overdue retrievability boost
        expect(intervals[2]).toMatch(new RegExp(`${expectedOverdueDays}\\s*day|${Math.round(expectedOverdueDays / 30)}\\s*month`, 'i'));
        await page.locator('button.grade.good').click();
        handled.add('overdue');
      } else if (srcdoc.includes('MD-LAPSE-1') && !handled.has('lapse')) {
        const intervals = await page.locator('.grades .grade-col .interval').allTextContents();
        expect(intervals[0].trim()).toMatch(/^10\s*min/i);
        await page.locator('button.grade.again').click();
        handled.add('lapse');
      } else if (srcdoc.includes('MD-LEECH-8') && !handled.has('leech')) {
        await page.locator('button.grade.again').click();
        handled.add('leech');
      } else {
        await page.locator('button.grade.good').click();
      }
      await page.waitForTimeout(300);
    }
    expect(handled.size).toBe(3);

    await page.locator('button.study-close').click();
    await expect(page).toHaveURL(new RegExp(`/decks/${seeded.deckId}$`), { timeout: 20_000 });

    // Verify all 3 cards in real prod Postgres
    await expect
      .poll(
        async () => {
          const rows = await fetchStudyBundleV2Prod(user.sbHeaders, seeded.deckId);
          const byId = new Map(rows.map((r) => [r.id, r]));
          const o = byId.get(overdueCard.cardId);
          const l = byId.get(lapseCard.cardId);
          const lc = byId.get(leechCard.cardId);
          return Boolean(
            o && o.state === 'REVIEW' && Number(o.interval_secs) >= 20 * 86400 &&
            l && l.state === 'RELEARNING' && Number(l.lapse_count) === 1 &&
            lc && lc.state === 'RELEARNING' && Number(lc.lapse_count) === 8,
          );
        },
        { timeout: 30_000, intervals: [500, 1000] },
      )
      .toBe(true);

    const rows = await fetchStudyBundleV2Prod(user.sbHeaders, seeded.deckId);
    const byId = new Map(rows.map((r) => [r.id, r]));
    const o = byId.get(overdueCard.cardId)!;
    const l = byId.get(lapseCard.cardId)!;
    const lc = byId.get(leechCard.cardId)!;

    // Overdue card stability increased dramatically (> 20 days), difficulty stayed bounded [1..10]
    expect(Number(o.fsrs_stability)).toBeGreaterThan(20);
    expect(Number(o.fsrs_difficulty)).toBeGreaterThanOrEqual(1);
    expect(Number(o.fsrs_difficulty)).toBeLessThanOrEqual(10);
    expect(Math.abs(Number(o.interval_secs) - expectedOverdueGood.intervalSecs)).toBeLessThanOrEqual(86400);

    // Lapsed card entered RELEARNING (10m, step 0) with decayed FSRS stability (< 5.0) and higher difficulty (> 5.0)
    expect(Number(l.interval_secs)).toBe(600);
    expect(l.fsrs_step).toBe(0);
    expect(Number(l.fsrs_stability)).toBeGreaterThan(0);
    expect(Number(l.fsrs_stability)).toBeLessThan(5.0);
    expect(Number(l.fsrs_difficulty)).toBeGreaterThan(5.0);

    // Leech card incremented to 8 lapses with valid decayed FSRS memory state
    expect(Number(lc.lapse_count)).toBe(8);
    expect(Number(lc.interval_secs)).toBe(600);
    expect(Number(lc.fsrs_stability)).toBeGreaterThan(0);
    expect(Number(lc.fsrs_stability)).toBeLessThan(10.0);
  } finally {
    await user.cleanup();
  }
});

test('Prod FSRS-6 Transition 2/4: Mid-Deck Algorithm Switching SM-2 -> FSRS-6 (lazy seed) -> SM-2 (clear fsrs_*)', async ({ page }) => {
  test.skip(!isEnabled(), 'Production FSRS-6 transition E2E only; run with E2E_FSRS6_TRANSITION_PROD=1.');

  const user = await createDisposableProdUser({
    prefix: 'fsrs6-switch-web',
    name: 'FSRS6 Switch Web',
    requirePremium: true,
  });

  try {
    const seeded = await seedPostgresDeckProd(user, {
      name: 'Mid-Deck Switch QA',
      topic: 'biology',
      presetId: 0, // Start on General SM-2!
      newCardsPerDay: 50,
      showCheckpoints: false,
      cards: [
        { question: 'SWITCH-01: SM2 graduated card', answer: 'Answer 1' },
        { question: 'SWITCH-02: SM2 to FSRS6 lazy seed card', answer: 'Answer 2' },
        { question: 'SWITCH-03: Return to SM2 card', answer: 'Answer 3' },
      ],
    });

    await signInWebProd(page, user, 'light');
    await page.goto(`/decks/${seeded.deckId}`);
    await expect(page.getByRole('heading', { name: 'Mid-Deck Switch QA' })).toBeVisible({ timeout: 20_000 });

    // Phase 1: Study SWITCH-01 under SM-2 -> EASY must show 4 days (SM-2) and write fsrs_* = NULL
    await page.goto(`/decks/${seeded.deckId}/study`);
    const frame = page.locator('iframe.card-frame');
    await expect(frame).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('button.show-answer')).toBeVisible({ timeout: 15_000 });
    await page.locator('button.show-answer').click();
    const sm2InitialIntervals = await page.locator('.grades .grade-col .interval').allTextContents();
    expect(sm2InitialIntervals[3].trim()).toMatch(/^4\s*day/i);
    await page.locator('button.grade.easy').click();
    await page.locator('button.study-close').click();
    await expect(page).toHaveURL(new RegExp(`/decks/${seeded.deckId}$`), { timeout: 25_000 });

    // Confirm SWITCH-01 persisted under SM-2 with fsrs_stability === null
    await expect
      .poll(
        async () => {
          const rows = await fetchStudyBundleV2Prod(user.sbHeaders, seeded.deckId);
          const c1 = rows.find((r) => r.id === seeded.cards[0].cardId);
          return c1 && c1.state === 'REVIEW' && Number(c1.interval_secs) === 4 * 86400 && c1.fsrs_stability === null;
        },
        { timeout: 30_000, intervals: [500, 1000] },
      )
      .toBe(true);

    // Seed SWITCH-02 as an existing graduated SM-2 REVIEW card (interval=12d, ease=2200, fsrs_* = NULL) due now
    const nowMs = Date.now();
    await upsertCardStateViaBulkSyncProd(user.sbHeaders, {
      deckId: seeded.deckId,
      cardId: seeded.cards[1].cardId,
      state: 'REVIEW',
      intervalSecs: 12 * 86400,
      easeFactor: 2200,
      lapseCount: 0,
      lastAnswerGiven: 'GOOD',
      lastReviewedAt: new Date(nowMs - 12 * 86400_000).toISOString(),
      dueDate: new Date(nowMs - 3600_000).toISOString(),
    });

    // Phase 2: Switch deck to FSRS-6 (Adaptive) in real Deck Settings UI
    await page.locator('button[aria-label="Settings"]').first().click();
    const settingsDialog = page.locator('.settings-root');
    await expect(settingsDialog).toBeVisible({ timeout: 10_000 });
    await settingsDialog.locator('button.preset-card').click();
    await settingsDialog.locator('label.preset-option', { hasText: 'FSRS-6 (Adaptive)' }).click();
    await settingsDialog.locator('button.save-button').click();
    await expect(settingsDialog).toBeHidden({ timeout: 15_000 });

    const fsrsDeck = await fetchUserDeckProd(user.sbHeaders, seeded.deckId);
    expect((fsrsDeck?.extra_config as Record<string, unknown>)?.scheduler).toBe('fsrs6');

    // Study SWITCH-02 (pre-existing SM-2 REVIEW card with fsrs_*=NULL) -> must lazily seed FSRS-6 S & D!
    await page.goto(`/decks/${seeded.deckId}/study`);
    await expect(frame).toBeVisible({ timeout: 20_000 });
    let gradedSwitch2 = false;
    for (let i = 0; i < 4; i += 1) {
      await expect(page.locator('button.show-answer')).toBeVisible({ timeout: 15_000 });
      const src = (await frame.getAttribute('srcdoc')) || '';
      await page.locator('button.show-answer').click();
      if (src.includes('SWITCH-02')) {
        await page.locator('button.grade.good').click();
        gradedSwitch2 = true;
        break;
      }
      await page.locator('button.grade.easy').click();
    }
    expect(gradedSwitch2, 'Must study pre-existing SM-2 REVIEW card SWITCH-02 under FSRS-6').toBe(true);
    await page.locator('button.study-close').click();
    await expect(page).toHaveURL(new RegExp(`/decks/${seeded.deckId}$`), { timeout: 20_000 });

    // Verify lazy SM-2 -> FSRS-6 seeding persisted non-null fsrs_stability & fsrs_difficulty in prod Postgres
    await expect
      .poll(
        async () => {
          const rows = await fetchStudyBundleV2Prod(user.sbHeaders, seeded.deckId);
          const c2 = rows.find((r) => r.id === seeded.cards[1].cardId);
          return c2 && c2.fsrs_stability != null && c2.fsrs_difficulty != null && Number(c2.interval_secs) > 12 * 86400;
        },
        { timeout: 30_000, intervals: [500, 1000] },
      )
      .toBe(true);

    // Phase 3: Switch back to General Spaced Repetition (SM-2) in real Deck Settings UI
    await page.locator('button[aria-label="Settings"]').first().click();
    await expect(settingsDialog).toBeVisible({ timeout: 10_000 });
    await settingsDialog.locator('button.preset-card').click();
    await settingsDialog.locator('label.preset-option', { hasText: 'General Spaced Repetition' }).click();
    await settingsDialog.locator('button.save-button').click();
    await expect(settingsDialog).toBeHidden({ timeout: 15_000 });

    const sm2Deck = await fetchUserDeckProd(user.sbHeaders, seeded.deckId);
    expect((sm2Deck?.extra_config as Record<string, unknown>)?.scheduler).toBe('sm2');

    // Study SWITCH-03 under SM-2 -> EASY must show 4 days again and leave fsrs_* = NULL
    await page.goto(`/decks/${seeded.deckId}/study`);
    await expect(frame).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('button.show-answer')).toBeVisible({ timeout: 15_000 });
    await page.locator('button.show-answer').click();
    const sm2Intervals = await page.locator('.grades .grade-col .interval').allTextContents();
    expect(sm2Intervals[3].trim()).toMatch(/^4\s*day/i);
    await page.locator('button.grade.easy').click();
    await page.locator('button.study-close').click();
    await expect(page).toHaveURL(new RegExp(`/decks/${seeded.deckId}$`), { timeout: 20_000 });

    await expect
      .poll(
        async () => {
          const rows = await fetchStudyBundleV2Prod(user.sbHeaders, seeded.deckId);
          const c3 = rows.find((r) => r.id === seeded.cards[2].cardId);
          return c3 && c3.state === 'REVIEW' && Number(c3.interval_secs) === 4 * 86400 && c3.fsrs_stability === null;
        },
        { timeout: 30_000, intervals: [500, 1000] },
      )
      .toBe(true);
  } finally {
    await user.cleanup();
  }
});

test('Prod FSRS-6 Transition 3/4: Custom / Filtered Study UI E2E on an FSRS-6 Deck', async ({ page }) => {
  test.skip(!isEnabled(), 'Production FSRS-6 transition E2E only; run with E2E_FSRS6_TRANSITION_PROD=1.');

  const user = await createDisposableProdUser({
    prefix: 'fsrs6-custom-web',
    name: 'FSRS6 Custom Web',
    requirePremium: true,
  });

  try {
    const seeded = await seedPostgresDeckProd(user, {
      name: 'FSRS-6 Custom Study QA',
      topic: 'biology',
      presetId: 3,
      newCardsPerDay: 50,
      showCheckpoints: false,
      cards: [
        { question: 'FS-REV-1: Glycolysis product', answer: 'Pyruvate', hasImage: true },
        { question: 'FS-REV-2: Krebs cycle site', answer: 'Mitochondrial matrix', hasImage: true },
        { question: 'FS-NEW-3: Electron transport ATP', answer: 'Oxidative phosphorylation', hasImage: false },
      ],
    });

    const nowMs = Date.now();
    // Seed FS-REV-1 & FS-REV-2 as active FSRS-6 REVIEW cards (not yet due for normal study -> perfect for Custom Study!)
    for (let i = 0; i < 2; i += 1) {
      await upsertCardStateViaBulkSyncProd(user.sbHeaders, {
        deckId: seeded.deckId,
        cardId: seeded.cards[i].cardId,
        state: 'REVIEW',
        intervalSecs: 6 * 86400,
        easeFactor: 2500,
        lapseCount: 0,
        lastAnswerGiven: 'GOOD',
        lastReviewedAt: new Date(nowMs - 3 * 86400_000).toISOString(),
        dueDate: new Date(nowMs + 3 * 86400_000).toISOString(),
        fsrsStability: 6.0,
        fsrsDifficulty: 5.0,
        fsrsStep: null,
      });
    }

    let calledCustomCardsV2 = false;
    page.on('request', (req) => {
      if (req.url().includes('/rest/v1/rpc/custom_study_cards_v2')) calledCustomCardsV2 = true;
    });

    await signInWebProd(page, user, 'light');
    await page.goto(`/decks/${seeded.deckId}`);
    await expect(page.getByRole('heading', { name: 'FSRS-6 Custom Study QA' })).toBeVisible({ timeout: 20_000 });

    // Open Study -> Custom study -> Choose your cards -> filter "Studied" (2 FSRS-6 REVIEW cards)
    await page.getByRole('button', { name: /^Study$/i }).click();
    const modeDialog = page.getByRole('dialog');
    await expect(modeDialog).toBeVisible({ timeout: 10_000 });
    await modeDialog.locator('button.option-wrap', { hasText: /Custom study/i }).click();

    const setupDialog = page.locator('.custom-study-root');
    await expect(setupDialog).toBeVisible({ timeout: 10_000 });
    await setupDialog.locator('button.study-option', { hasText: /Choose your cards/i }).click();
    await expect(setupDialog.locator('.filter-count')).toContainText('3', { timeout: 15_000 });

    await setupDialog.locator('label.filter-row', { hasText: /Contains image/i }).locator('input[type="checkbox"]').check();
    await expect(setupDialog.locator('.filter-count')).toContainText('2', { timeout: 15_000 });

    await setupDialog.locator('button.filter-start').click();
    await expect(page).toHaveURL(new RegExp(`/decks/${seeded.deckId}/study\\?custom=`), { timeout: 20_000 });

    const frame = page.locator('iframe.card-frame');
    await expect(frame).toBeVisible({ timeout: 20_000 });

    // Study both filtered FSRS-6 REVIEW cards (Card 1 -> GOOD, Card 2 -> AGAIN)
    await page.locator('button.show-answer').click();
    await page.locator('button.grade.good').click();
    await expect(page.locator('button.show-answer')).toBeVisible({ timeout: 15_000 });
    await page.locator('button.show-answer').click();
    await page.locator('button.grade.again').click();

    const results = page.locator('.custom-results-screen');
    await expect(results).toBeVisible({ timeout: 20_000 });
    await expect(results.locator('.result-card')).toHaveCount(2);
    expect(calledCustomCardsV2, 'Web Custom Study must fetch FSRS state via prod custom_study_cards_v2').toBe(true);

    await results.locator('button.done-button').click();
    await expect(page).toHaveURL(new RegExp(`/decks/${seeded.deckId}$`), { timeout: 20_000 });

    // Verify prod user_card_states preserved/updated FSRS-6 stability & difficulty cleanly
    await expect
      .poll(
        async () => {
          const rows = await fetchStudyBundleV2Prod(user.sbHeaders, seeded.deckId);
          const c1 = rows.find((r) => r.id === seeded.cards[0].cardId);
          const c2 = rows.find((r) => r.id === seeded.cards[1].cardId);
          return Boolean(
            c1 && c1.fsrs_stability != null && Number(c1.fsrs_stability) !== 6.0 &&
            c2 && c2.fsrs_stability != null && Number(c2.fsrs_stability) !== 6.0,
          );
        },
        { timeout: 30_000, intervals: [500, 1000] },
      )
      .toBe(true);
  } finally {
    await user.cleanup();
  }
});

test('Prod FSRS-6 Transition 4/4: Legacy Shipping Client Interop (bulk_sync v4 -> legacy v3 clears fsrs_* -> FSRS-6 lazy re-seed)', async ({ page }) => {
  test.skip(!isEnabled(), 'Production FSRS-6 transition E2E only; run with E2E_FSRS6_TRANSITION_PROD=1.');

  const user = await createDisposableProdUser({
    prefix: 'fsrs6-legacy-web',
    name: 'FSRS6 Legacy Web',
    requirePremium: true,
  });

  try {
    const seeded = await seedPostgresDeckProd(user, {
      name: 'FSRS-6 Legacy Interop QA',
      topic: 'biology',
      presetId: 3,
      newCardsPerDay: 50,
      showCheckpoints: false,
      cards: [
        { question: 'LEGACY-INTEROP-01: Enzyme that unwinds DNA', answer: 'Helicase' },
      ],
    });
    const targetCardId = seeded.cards[0].cardId;

    // 1. Study the card on Web FSRS-6 (EASY -> 8d REVIEW with non-null fsrs_stability & fsrs_difficulty)
    await signInWebProd(page, user, 'light');
    await page.goto(`/decks/${seeded.deckId}/study`);
    const frame = page.locator('iframe.card-frame');
    await expect(frame).toBeVisible({ timeout: 20_000 });
    await page.locator('button.show-answer').click();
    await page.locator('button.grade.easy').click();
    await page.waitForTimeout(400);
    if (await page.locator('button.study-close').isVisible().catch(() => false)) {
      await page.locator('button.study-close').click();
    }

    let initialStability = 0;
    await expect
      .poll(
        async () => {
          const rows = await fetchStudyBundleV2Prod(user.sbHeaders, seeded.deckId);
          const row = rows.find((r) => r.id === targetCardId);
          if (row && row.fsrs_stability != null && row.fsrs_difficulty != null) {
            initialStability = Number(row.fsrs_stability);
            return true;
          }
          return false;
        },
        { timeout: 30_000, intervals: [500, 1000] },
      )
      .toBe(true);
    expect(initialStability).toBeGreaterThan(5);

    // 2. Simulate an un-updated shipping App Store client (iOS 2.3.4) sending a legacy bulk_sync cardStatus op
    //    WITHOUT fsrsStability / fsrsDifficulty / fsrsStep -> prod bulk_sync v80 routes to upsert_user_card_state_v3
    //    which MUST clear fsrs_stability, fsrs_difficulty, fsrs_step to NULL!
    const nowMs = Date.now();
    await upsertCardStateViaBulkSyncProd(user.sbHeaders, {
      deckId: seeded.deckId,
      cardId: targetCardId,
      state: 'REVIEW',
      intervalSecs: 10 * 86400, // 10 days SM-2 interval
      easeFactor: 2200, // maps to lazy D_init = 5 - (2200-2500)/300 = 6.0
      lapseCount: 0,
      lastAnswerGiven: 'GOOD',
      lastReviewedAt: new Date(nowMs - 10 * 86400_000).toISOString(),
      dueDate: new Date(nowMs - 60_000).toISOString(), // due now for the next FSRS-6 study!
      updatedAt: new Date(Date.now() + 500).toISOString(), // newer than Web's earlier write, older than next study
    });
    await page.waitForTimeout(1_000);

    const afterLegacyRows = await fetchStudyBundleV2Prod(user.sbHeaders, seeded.deckId);
    const afterLegacy = afterLegacyRows.find((r) => r.id === targetCardId)!;
    expect(afterLegacy.fsrs_stability, 'Legacy v3 write MUST clear stale fsrs_stability to NULL').toBeNull();
    expect(afterLegacy.fsrs_difficulty, 'Legacy v3 write MUST clear stale fsrs_difficulty to NULL').toBeNull();
    expect(afterLegacy.fsrs_step, 'Legacy v3 write MUST clear stale fsrs_step to NULL').toBeNull();
    expect(Number(afterLegacy.interval_secs)).toBe(10 * 86400);
    expect(Number(afterLegacy.ease_factor)).toBe(2200);

    // 3. Re-open Web Study UI on the FSRS-6 deck -> must lazily re-seed from (S_init=10.0, D_init=6.0)
    //    instead of reusing the stale pre-legacy stability!
    const prodDeck = await fetchUserDeckProd(user.sbHeaders, seeded.deckId);
    const fsrsCfg = { isFsrs6: true, fsrsConfig: parseFsrs6Config((prodDeck?.extra_config || {}) as Record<string, unknown>, {}) };
    const expectedReseed = scheduleFsrs6(
      {
        state: 'REVIEW',
        intervalSecs: 10 * 86400,
        easeFactor: 2200,
        lapseCount: 0,
        fsrsStability: null,
        fsrsDifficulty: null,
        fsrsStep: null,
        lastReviewedAt: afterLegacy.last_reviewed,
      },
      'GOOD',
      fsrsCfg,
      new Date(),
    );

    await page.goto(`/decks/${seeded.deckId}/study`);
    await expect(frame).toBeVisible({ timeout: 20_000 });
    await page.locator('button.show-answer').click();
    await page.locator('button.grade.good').click();
    await page.waitForTimeout(400);
    if (await page.locator('button.study-close').isVisible().catch(() => false)) {
      await page.locator('button.study-close').click();
    }

    await expect
      .poll(
        async () => {
          const rows = await fetchStudyBundleV2Prod(user.sbHeaders, seeded.deckId);
          const row = rows.find((r) => r.id === targetCardId);
          return row && row.fsrs_stability != null && row.fsrs_difficulty != null;
        },
        { timeout: 30_000, intervals: [500, 1000] },
      )
      .toBe(true);

    const finalRows = await fetchStudyBundleV2Prod(user.sbHeaders, seeded.deckId);
    const finalCard = finalRows.find((r) => r.id === targetCardId)!;
    expect(Math.abs(Number(finalCard.fsrs_stability) - Number(expectedReseed.fsrsStability))).toBeLessThan(0.5);
    expect(Math.abs(Number(finalCard.fsrs_difficulty) - Number(expectedReseed.fsrsDifficulty))).toBeLessThan(0.1);
    expect(Math.abs(Number(finalCard.interval_secs) - expectedReseed.intervalSecs)).toBeLessThanOrEqual(86400);
  } finally {
    await user.cleanup();
  }
});
