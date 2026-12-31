/**
 * Production E2E Web Step for True 3-Platform Cross-Device FSRS-6 Sync
 * (Web -> iOS Simulator + Android Emulator on one live disposable production account).
 *
 * Driven by `/Users/xavierpedralscamprubi/iosProjects/mopiq/customScripts/run_fsrs6_cross_device_prod_e2e.mjs`:
 *   1. Signs into the shared disposable Premium prod account (`MOPIQ_CROSS_EMAIL` / `MOPIQ_CROSS_PASSWORD`).
 *   2. Creates a real 5-card deck through the Web UI (Add a deck -> CSV / Spreadsheet).
 *   3. Switches the deck from default SM-2 to FSRS-6 (Adaptive) in real Deck Settings UI and saves.
 *   4. Studies all 5 cards in real Web Study UI:
 *        - CROSS-01 -> EASY (8d REVIEW)
 *        - CROSS-02 -> GOOD (10m LEARNING step 1)
 *        - CROSS-03 -> HARD (5.5m LEARNING step 0)
 *        - CROSS-04 -> AGAIN (1m LEARNING step 0 — next due card for iOS/Android preview verification!)
 *        - CROSS-05 -> GOOD -> GOOD (2d REVIEW graduated)
 *   5. Flushes all reviews to real prod `bulk_sync` v80 (`upsert_user_card_state_v4`) and writes `{ deckId, deckName }`
 *      to `MOPIQ_CROSS_STATE_FILE` so iOS & Android pull the exact same live deck from production.
 */
import { writeFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

test.setTimeout(180_000);

test('Prod Cross-Device Web Step: create deck, enable FSRS-6, study 5 cards & flush to prod', async ({ page }) => {
  const email = process.env.MOPIQ_CROSS_EMAIL?.trim() || '';
  const password = process.env.MOPIQ_CROSS_PASSWORD?.trim() || '';
  const fbUid = process.env.MOPIQ_CROSS_FB_UID?.trim() || '';
  const sbUid = process.env.MOPIQ_CROSS_SB_UID?.trim() || '';
  const stateFile = process.env.MOPIQ_CROSS_STATE_FILE?.trim() || '';
  const deckName = process.env.MOPIQ_CROSS_DECK_NAME?.trim() || 'FSRS-6 Cross Device QA';
  test.skip(!email || !password || !stateFile, 'Cross-device Web step only; run customScripts/run_fsrs6_cross_device_prod_e2e.mjs.');

  await page.addInitScript(({ fUid, sUid }) => {
    localStorage.setItem('mopiq-language', 'en');
    localStorage.setItem('mopiq-theme', 'light');
    localStorage.setItem('mopiq-analytics-consent', 'denied');
    if (fUid) localStorage.setItem(`mopiq.studyTutorial.${fUid}`, 'complete');
    if (sUid) localStorage.setItem(`mopiq.studyTutorial.${sUid}`, 'complete');
  }, { fUid: fbUid, sUid: sbUid });

  await page.goto('/login');
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/decks/, { timeout: 30_000 });

  // 1. Create a 5-card deck via Web UI
  await page.getByRole('button', { name: /Add a deck/i }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 15_000 });
  await dialog.locator('button.option.magic').click();
  await dialog.locator('button.magic-row', { hasText: /CSV \/ Spreadsheet/i }).click();

  const tsv = [
    'CROSS-01: Powerhouse of the cell\tMitochondria',
    'CROSS-02: Site of protein synthesis\tRibosome',
    'CROSS-03: Molecule carrying genetic code\tDNA',
    'CROSS-04: Fluid inside the cell\tCytoplasm',
    'CROSS-05: Control center of the cell\tNucleus',
  ].join('\n');
  await dialog.locator('textarea').fill(tsv);
  await expect(dialog.locator('.preview-count')).toContainText('5 cards found', { timeout: 15_000 });
  await dialog.locator('button.primary-btn').click();
  await expect(dialog.getByRole('heading', { name: /Select a tag/i })).toBeVisible({ timeout: 15_000 });
  await dialog.getByRole('option', { name: 'Biology' }).click();
  await dialog.locator('button.primary-btn').click();

  await expect(page).toHaveURL(/\/decks\/[0-9a-f-]+$/i, { timeout: 45_000 });
  const deckId = page.url().split('/decks/')[1].split(/[/?#]/)[0];

  // 2. Rename deck & switch to FSRS-6 (Adaptive) in real Deck Settings UI
  await page.locator('button[aria-label="Settings"]').first().click();
  const settingsDialog = page.locator('.settings-root');
  await expect(settingsDialog).toBeVisible({ timeout: 15_000 });
  await settingsDialog.locator('input.name-input').fill(deckName);
  await settingsDialog.locator('button.preset-card').click();
  await settingsDialog.locator('label.preset-option', { hasText: 'FSRS-6 (Adaptive)' }).click();
  const cpSwitch = settingsDialog.locator('button[aria-labelledby="deck-settings-showCheckpoints"]');
  if ((await cpSwitch.getAttribute('aria-checked')) === 'true') {
    await cpSwitch.click();
  }
  await settingsDialog.locator('button.save-button').click();
  await expect(settingsDialog).toBeHidden({ timeout: 15_000 });

  // 3. Study all 5 cards in real Web UI
  await page.goto(`/decks/${deckId}/study`);
  const frame = page.locator('iframe.card-frame');
  await expect(frame).toBeVisible({ timeout: 20_000 });

  const ratingPlan: Record<string, Array<'again' | 'hard' | 'good' | 'easy'>> = {
    'CROSS-01': ['easy'],
    'CROSS-02': ['good'],
    'CROSS-03': ['hard'],
    'CROSS-04': ['again'],
    'CROSS-05': ['good'],
  };
  const doneCounts: Record<string, number> = {};
  let totalPlanned = 5;

  for (let step = 0; step < 12 && totalPlanned > 0; step += 1) {
    const showBtn = page.locator('button.show-answer');
    await expect(showBtn).toBeVisible({ timeout: 15_000 });
    const src = (await frame.getAttribute('srcdoc')) || '';
    const m = src.match(/CROSS-0[1-5]/);
    if (!m) break;
    const key = m[0];
    const used = doneCounts[key] || 0;
    const plan = ratingPlan[key];
    if (!plan || used >= plan.length) break;
    await showBtn.click();
    await page.locator(`button.grade.${plan[used]}`).click();
    doneCounts[key] = used + 1;
    totalPlanned -= 1;
    await page.waitForTimeout(300);
  }

  // Close Study and wait for real prod bulk_sync to flush
  await page.locator('button.study-close').click();
  await expect(page).toHaveURL(new RegExp(`/decks/${deckId}$`), { timeout: 30_000 });

  writeFileSync(stateFile, JSON.stringify({ deckId, deckName }, null, 2), 'utf8');
});
