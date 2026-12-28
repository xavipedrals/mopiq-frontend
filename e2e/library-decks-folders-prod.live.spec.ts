import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';

/**
 * Production Library Decks & Top-Level Folders CRUD, Search, and Move E2E (Web).
 *
 * Matches the full 7-phase iOS & Android production E2E contract 1:1:
 *   Phase 1 — Deck CRUD: create 3 decks (Biology Cells [Biology], Spanish Verbs, Scratch Deck),
 *             rename + retopic D1 -> Biology Genetics [Medicine], delete D3.
 *   Phase 2 — Top-Level Library Folder CRUD: create 3 folders (Science Lab [🧬/green],
 *             Languages Hub [AI], Temp Folder [📚/sky]), read empty folder, rename + restyle
 *             F1 -> STEM Archive [🧪/indigo], delete F3.
 *   Phase 3 — Move decks into folder (root -> STEM Archive).
 *   Phase 4 — Move deck between folders (STEM Archive -> Languages Hub), asserting selected state.
 *   Phase 5 — Search folders, nested decks (with parent folder badge), and stale/deleted names.
 *   Phase 6 — Mid-flow full page reload while decks are filed.
 *   Phase 7 — Move both decks back to "Not in a folder", search root, final reload, and verify
 *             exact final state + version history in prod Supabase (`get_library_organization`).
 */

const firebaseSource = readFileSync(new URL('../src/firebaseInit.js', import.meta.url), 'utf8');
const supabaseSource = readFileSync(new URL('../src/supabaseInit.js', import.meta.url), 'utf8');
function requiredMatch(source: string, pattern: RegExp): string {
  const value = source.match(pattern)?.[1];
  if (!value) throw new Error('Could not read public app configuration');
  return value;
}
const FIREBASE_API_KEY = requiredMatch(firebaseSource, /apiKey:\s*["']([^"']+)/);
const FIREBASE_PROJECT_ID = requiredMatch(firebaseSource, /projectId:\s*["']([^"']+)/);
const SUPABASE_URL = requiredMatch(supabaseSource, /supabaseUrl\s*=\s*(?:[^'"\n]*\?\?\s*)?["']([^"']+)/).replace(/\/$/, '');
const SUPABASE_ANON_KEY = requiredMatch(supabaseSource, /supabaseAnonKey\s*=\s*(?:[^'"\n]*\?\?\s*)?["']([^"']+)/);

async function createDisposableProdUser() {
  const email = `mopiq-e2e-lib-web-${Date.now()}-${randomUUID().slice(0, 8)}@example.com`;
  const password = `Pw!${randomUUID()}a9`;
  const name = 'Library E2E Web';

  const fbRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  const fb = (await fbRes.json()) as { localId?: string; idToken?: string; error?: { message?: string } };
  if (!fbRes.ok || !fb.localId || !fb.idToken) {
    throw new Error(`Firebase signUp failed: ${fb.error?.message || fbRes.status}`);
  }

  const bridgeRes = await fetch(`https://us-central1-${FIREBASE_PROJECT_ID}.cloudfunctions.net/getSupabaseTokensV1`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${fb.idToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: {} }),
  });
  const bridge = (await bridgeRes.json()) as {
    result?: { access_token?: string; supabase_uid?: string };
    data?: { access_token?: string; supabase_uid?: string };
  };
  const session = bridge.result || bridge.data;
  if (!bridgeRes.ok || !session?.access_token || !session?.supabase_uid) {
    throw new Error(`getSupabaseTokensV1 failed (${bridgeRes.status})`);
  }

  const sbHeaders = {
    Authorization: `Bearer ${session.access_token}`,
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };

  const metaRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: 'PUT',
    headers: sbHeaders,
    body: JSON.stringify({ data: { mopiq_onboarding_completed: true, name } }),
  });
  if (!metaRes.ok) throw new Error(`Failed to mark onboarding completed (${metaRes.status})`);

  const nowIso = new Date().toISOString();
  const syncRes = await fetch(`${SUPABASE_URL}/functions/v1/profile-sync`, {
    method: 'POST',
    headers: sbHeaders,
    body: JSON.stringify({
      name,
      imageStoragePath: null,
      experience: 0,
      level: 1,
      secondsStudied: 0,
      daysUsingApp: 1,
      cardsStudied: 0,
      avatarNumber: 0,
      dailyTimeObjective: 'study15minutesPerDay',
      joinedDate: nowIso,
      lastUsed: nowIso,
      isPremium: false,
      lastDailyBonusClaimed: null,
      locale: 'en',
    }),
  });
  if (!syncRes.ok && syncRes.status !== 409) {
    throw new Error(`profile-sync failed (${syncRes.status}): ${await syncRes.text()}`);
  }

  return {
    email,
    password,
    firebaseUid: fb.localId,
    firebaseIdToken: fb.idToken,
    supabaseUid: session.supabase_uid,
    sbHeaders,
  };
}

async function fetchDeckList(sbHeaders: Record<string, string>) {
  const now = new Date();
  const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0)).toISOString();
  const dayEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0)).toISOString();
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_user_deck_list_with_meta`, {
    method: 'POST',
    headers: sbHeaders,
    body: JSON.stringify({
      p_limit: 50,
      p_study_day_start: dayStart,
      p_study_day_end_exclusive: dayEnd,
      p_offset: 0,
    }),
  });
  if (!res.ok) {
    throw new Error(`get_user_deck_list_with_meta failed (${res.status}): ${await res.text()}`);
  }
  return (await res.json()) as Array<{ deck_id?: string; id?: string; firebase_id?: string; name?: string; topic?: string }>;
}

async function createDeck(page: Page, name: string, topicLabel?: string) {
  const addDeckBtn = page
    .getByTestId('library-add-deck')
    .or(page.locator('main').getByRole('button', { name: 'Add a deck' }));
  await addDeckBtn.first().click();
  const dialog = page.locator('.sheet-root[role="dialog"]');
  await expect(dialog).toBeVisible({ timeout: 15_000 });
  await dialog.locator('button.option.create').click();
  const nameInput = dialog.locator('input[type="text"]');
  await expect(nameInput).toBeVisible({ timeout: 10_000 });
  await nameInput.fill(name);

  if (topicLabel) {
    await dialog.locator('button.name-topic-row').click();
    const option = dialog.getByRole('option', { name: topicLabel, exact: true });
    await expect(option).toBeVisible({ timeout: 10_000 });
    await option.click();
    await dialog.locator('button[type="submit"]').click();
    await expect(dialog.locator('#add-deck-name-title')).toBeVisible({ timeout: 10_000 });
  }
  await dialog.locator('button[type="submit"]').click();

  await expect(dialog).toBeHidden({ timeout: 25_000 });
  await expect(page.locator('.sidebar .deck-row-shell', { hasText: name }).first()).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.detail .hero h1')).toHaveText(name, { timeout: 20_000 });
}

async function createFolder(
  page: Page,
  name: string,
  manual?: { color: string; emoji: string },
) {
  await page.getByTestId('library-new-folder').click();
  const sheet = page.getByTestId('library-folder-sheet');
  await expect(sheet).toBeVisible({ timeout: 10_000 });
  await sheet.getByTestId('library-folder-name-input').fill(name);

  if (manual) {
    await sheet.getByTestId('library-appearance-manual').click();
    await sheet.getByTestId(`library-color-${manual.color}`).click();
    await sheet.getByTestId(`library-emoji-${manual.emoji}`).click();
  }

  await sheet.getByTestId('library-save-folder').click();
  await expect(sheet).toBeHidden({ timeout: 20_000 });
  await expect(page.locator('.sidebar .library-folder-row', { hasText: name }).first()).toBeVisible({ timeout: 15_000 });
}

async function moveDeckToDestination(
  page: Page,
  deckName: string,
  destinationLabel: string,
  options: { expectedSelectedLabel?: string; isRoot?: boolean } = {},
) {
  const deckShell = page.locator('.sidebar .deck-row-shell', { hasText: deckName }).first();
  await expect(deckShell).toBeVisible({ timeout: 15_000 });
  await deckShell.locator('button.deck-menu-btn').click();

  const menu = page.locator('.lib-menu-panel[role="menu"]');
  await expect(menu).toBeVisible({ timeout: 10_000 });
  await menu.getByRole('menuitem', { name: 'Move to folder' }).click();

  const moveSheet = page.getByTestId('library-move-sheet');
  await expect(moveSheet).toBeVisible({ timeout: 10_000 });

  if (options.expectedSelectedLabel) {
    const currentOpt = moveSheet.getByRole('option', { name: options.expectedSelectedLabel });
    await expect(currentOpt).toHaveAttribute('aria-selected', 'true');
  }

  const destButton = options.isRoot
    ? moveSheet.getByTestId('library-destination-root')
    : moveSheet.getByRole('option', { name: destinationLabel });
  await expect(destButton).toBeVisible({ timeout: 10_000 });
  await destButton.click();
  await expect(moveSheet).toBeHidden({ timeout: 20_000 });
}

test.describe.configure({ mode: 'serial' });
test.setTimeout(240_000);

test('Prod Library Decks & Top-Level Folders CRUD, Search, Move & Reload (Web)', async ({ page }, testInfo) => {
  test.skip(
    process.env.E2E_LIBRARY_FOLDERS_PROD !== '1' && process.env.E2E_RELEASE_PROD !== '1',
    'Production Library Decks & Folders E2E only; run with E2E_LIBRARY_FOLDERS_PROD=1.',
  );

  const user = await createDisposableProdUser();

  try {
    await page.addInitScript(({ fbUid, sbUid }) => {
      localStorage.setItem('mopiq-language', 'en');
      localStorage.setItem('mopiq-theme', 'light');
      localStorage.setItem('mopiq-analytics-consent', 'denied');
      localStorage.setItem(`mopiq.studyTutorial.${fbUid}`, 'complete');
      localStorage.setItem(`mopiq.studyTutorial.${sbUid}`, 'complete');
    }, { fbUid: user.firebaseUid, sbUid: user.supabaseUid });

    await test.step('Phase 1: Sign in & Deck CRUD (create 3, rename + retopic D1, delete D3)', async () => {
      await page.goto('/login');
      await page.locator('input[type="email"]').fill(user.email);
      await page.locator('input[type="password"]').fill(user.password);
      await page.locator('form button[type="submit"]').click();
      await expect(page).toHaveURL(/\/decks/, { timeout: 30_000 });
      const initialAddDeckBtn = page
        .getByTestId('library-add-deck')
        .or(page.locator('main').getByRole('button', { name: 'Add a deck' }));
      await expect(initialAddDeckBtn.first()).toBeVisible({ timeout: 20_000 });

      await createDeck(page, 'Biology Cells', 'Biology');
      await createDeck(page, 'Spanish Verbs');
      await createDeck(page, 'Scratch Deck');

      // Rename Biology Cells -> Biology Genetics & topic -> Medicine
      await page.locator('.sidebar .deck-row', { hasText: 'Biology Cells' }).first().click();
      await expect(page.locator('.detail .hero h1')).toHaveText('Biology Cells', { timeout: 15_000 });
      await page.locator('.detail button[aria-label="Settings"]').click();
      const settings = page.locator('.settings-root[role="dialog"]');
      await expect(settings).toBeVisible({ timeout: 10_000 });
      await settings.locator('.name-row input[type="text"]').fill('Biology Genetics');

      await settings.locator('button.topic-trigger').click();
      const picker = settings.locator('.picker-layer[role="dialog"]');
      await expect(picker).toBeVisible({ timeout: 10_000 });
      await picker.getByRole('option', { name: 'Medicine', exact: true }).click();
      await picker.locator('button.save-button').click();
      await expect(picker).toBeHidden({ timeout: 15_000 });

      await settings.locator('footer.settings-footer button.save-button').click();
      await expect(settings).toBeHidden({ timeout: 25_000 });
      await expect(page.locator('.detail .hero h1')).toHaveText('Biology Genetics', { timeout: 15_000 });
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Biology Genetics' })).toHaveCount(1);
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Biology Cells' })).toHaveCount(0);

      // Delete D3 ("Scratch Deck")
      await page.locator('.sidebar .deck-row', { hasText: 'Scratch Deck' }).first().click();
      await expect(page.locator('.detail .hero h1')).toHaveText('Scratch Deck', { timeout: 15_000 });
      await page.locator('.detail button[aria-label="Settings"]').click();
      await expect(settings).toBeVisible({ timeout: 10_000 });
      await settings.locator('button.action-row.destructive').click();
      const confirm = page.locator('[role="dialog"]').last();
      await confirm.getByRole('button', { name: /Delete deck/i }).click();
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Scratch Deck' })).toHaveCount(0, { timeout: 25_000 });
    });

    await test.step('Phase 2: Top-Level Library Folder CRUD (create 3, read empty, rename + restyle F1, delete F3)', async () => {
      await createFolder(page, 'Science Lab', { color: 'green', emoji: '🧬' });
      await createFolder(page, 'Languages Hub');
      await createFolder(page, 'Temp Folder', { color: 'sky', emoji: '📚' });

      // Read empty F1
      const scienceRow = page.locator('.sidebar .library-folder-row', { hasText: 'Science Lab' }).first();
      await scienceRow.locator('button.library-folder-main').click();
      await expect(page.getByTestId('library-folder-header')).toContainText('Science Lab');
      await expect(page.getByTestId('library-empty-state')).toContainText('Your folder is ready');
      await page.getByTestId('library-folder-back').click();
      await expect(scienceRow).toBeVisible({ timeout: 10_000 });

      // Rename F1 -> STEM Archive (verify green restored, change to indigo + 🧪)
      await scienceRow.locator('button.row-menu-btn').click();
      const menu = page.locator('.lib-menu-panel[role="menu"]');
      await expect(menu).toBeVisible({ timeout: 10_000 });
      await menu.getByRole('menuitem', { name: 'Rename folder' }).click();
      const folderSheet = page.getByTestId('library-folder-sheet');
      await expect(folderSheet).toBeVisible({ timeout: 10_000 });
      await expect(folderSheet.getByTestId('library-color-green')).toHaveAttribute('aria-checked', 'true');
      await folderSheet.getByTestId('library-folder-name-input').fill('STEM Archive');
      await folderSheet.getByTestId('library-color-indigo').click();
      await folderSheet.getByTestId('library-emoji-🧪').click();
      await folderSheet.getByTestId('library-save-folder').click();
      await expect(folderSheet).toBeHidden({ timeout: 20_000 });
      await expect(page.locator('.sidebar .library-folder-row', { hasText: 'STEM Archive' })).toHaveCount(1);
      await expect(page.locator('.sidebar .library-folder-row', { hasText: 'Science Lab' })).toHaveCount(0);

      // Delete F3 ("Temp Folder")
      const tempRow = page.locator('.sidebar .library-folder-row', { hasText: 'Temp Folder' }).first();
      await tempRow.locator('button.row-menu-btn').click();
      await expect(menu).toBeVisible({ timeout: 10_000 });
      await menu.getByRole('menuitem', { name: 'Delete folder' }).click();
      const deleteDialog = page.locator('[role="dialog"]').last();
      await expect(deleteDialog).toContainText('Delete folder');
      await deleteDialog.getByRole('button', { name: 'Delete folder' }).click();
      await expect(page.locator('.sidebar .library-folder-row', { hasText: 'Temp Folder' })).toHaveCount(0, { timeout: 20_000 });
    });

    await test.step('Phase 3: Move both decks into STEM Archive (root -> F1)', async () => {
      await moveDeckToDestination(page, 'Biology Genetics', 'STEM Archive');
      await moveDeckToDestination(page, 'Spanish Verbs', 'STEM Archive');

      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Biology Genetics' })).toHaveCount(0);
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Spanish Verbs' })).toHaveCount(0);
      const stemRow = page.locator('.sidebar .library-folder-row', { hasText: 'STEM Archive' }).first();
      await expect(stemRow).toContainText('2 decks');
    });

    await test.step('Phase 4: Move Spanish Verbs from STEM Archive to Languages Hub (F1 -> F2)', async () => {
      const stemRow = page.locator('.sidebar .library-folder-row', { hasText: 'STEM Archive' }).first();
      await stemRow.locator('button.library-folder-main').click();
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Biology Genetics' })).toHaveCount(1);
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Spanish Verbs' })).toHaveCount(1);

      await moveDeckToDestination(page, 'Spanish Verbs', 'Languages Hub', { expectedSelectedLabel: 'STEM Archive' });
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Spanish Verbs' })).toHaveCount(0);
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Biology Genetics' })).toHaveCount(1);

      await page.getByTestId('library-folder-back').click();
      await expect(stemRow).toContainText('1 deck');
      const langRow = page.locator('.sidebar .library-folder-row', { hasText: 'Languages Hub' }).first();
      await expect(langRow).toContainText('1 deck');

      await langRow.locator('button.library-folder-main').click();
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Spanish Verbs' })).toHaveCount(1);
      await page.getByTestId('library-folder-back').click();
    });

    await test.step('Phase 5: Search folders, nested decks, and stale/deleted names', async () => {
      const search = page.getByTestId('library-search-input');

      await search.fill('STEM');
      await expect(page.locator('.sidebar .library-folder-row', { hasText: 'STEM Archive' })).toHaveCount(1);
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Biology Genetics' })).toHaveCount(1);
      await expect(page.locator('.sidebar .deck-parent-folder-tag', { hasText: 'STEM Archive' })).toHaveCount(1);
      await expect(page.locator('.sidebar .library-folder-row', { hasText: 'Languages Hub' })).toHaveCount(0);
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Spanish Verbs' })).toHaveCount(0);

      await search.fill('Verbs');
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Spanish Verbs' })).toHaveCount(1);
      await expect(page.locator('.sidebar .deck-parent-folder-tag', { hasText: 'Languages Hub' })).toHaveCount(1);
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Biology Genetics' })).toHaveCount(0);
      await expect(page.locator('.sidebar .library-folder-row', { hasText: 'STEM Archive' })).toHaveCount(0);

      for (const stale of ['Biology Cells', 'Science Lab', 'Scratch', 'Temp']) {
        await search.fill(stale);
        await expect(page.getByTestId('library-empty-state')).toContainText('No matching decks');
      }

      await page.getByTestId('library-search-clear').click();
      await expect(page.locator('.sidebar .library-folder-row', { hasText: 'STEM Archive' })).toHaveCount(1);
      await expect(page.locator('.sidebar .library-folder-row', { hasText: 'Languages Hub' })).toHaveCount(1);
    });

    await test.step('Phase 6: Mid-flow page reload while decks are filed', async () => {
      await page.reload();
      const stemRow = page.locator('.sidebar .library-folder-row', { hasText: 'STEM Archive' }).first();
      const langRow = page.locator('.sidebar .library-folder-row', { hasText: 'Languages Hub' }).first();
      await expect(stemRow).toBeVisible({ timeout: 25_000 });
      await expect(langRow).toBeVisible({ timeout: 15_000 });
      await expect(stemRow).toContainText('1 deck');
      await expect(langRow).toContainText('1 deck');
      await expect(page.locator('.sidebar .library-folder-row', { hasText: 'Temp Folder' })).toHaveCount(0);
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Scratch Deck' })).toHaveCount(0);
    });

    await test.step('Phase 7: Move decks back to "Not in a folder", reload & verify prod Supabase', async () => {
      const stemRow = page.locator('.sidebar .library-folder-row', { hasText: 'STEM Archive' }).first();
      await stemRow.locator('button.library-folder-main').click();
      await moveDeckToDestination(page, 'Biology Genetics', 'Not in a folder', {
        expectedSelectedLabel: 'STEM Archive',
        isRoot: true,
      });
      await expect(page.getByTestId('library-empty-state')).toContainText('Your folder is ready');
      await page.getByTestId('library-folder-back').click();

      const langRow = page.locator('.sidebar .library-folder-row', { hasText: 'Languages Hub' }).first();
      await langRow.locator('button.library-folder-main').click();
      await moveDeckToDestination(page, 'Spanish Verbs', 'Not in a folder', {
        expectedSelectedLabel: 'Languages Hub',
        isRoot: true,
      });
      await expect(page.getByTestId('library-empty-state')).toContainText('Your folder is ready');
      await page.getByTestId('library-folder-back').click();

      await expect(stemRow).toContainText('0 decks');
      await expect(langRow).toContainText('0 decks');
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Biology Genetics' })).toHaveCount(1);
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Spanish Verbs' })).toHaveCount(1);

      // Search root deck after moving out of folder (no parent folder badge)
      const search = page.getByTestId('library-search-input');
      await search.fill('Spanish');
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Spanish Verbs' })).toHaveCount(1);
      await expect(page.locator('.sidebar .deck-parent-folder-tag')).toHaveCount(0);
      await page.getByTestId('library-search-clear').click();

      // Final page reload persistence check
      await page.reload();
      await expect(page.locator('.sidebar .library-folder-row', { hasText: 'STEM Archive' })).toContainText('0 decks', { timeout: 25_000 });
      await expect(page.locator('.sidebar .library-folder-row', { hasText: 'Languages Hub' })).toContainText('0 decks');
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Biology Genetics' })).toHaveCount(1);
      await expect(page.locator('.sidebar .deck-row-shell', { hasText: 'Spanish Verbs' })).toHaveCount(1);

      await testInfo.attach('web-prod-library-final-light', {
        body: await page.screenshot({ fullPage: true }),
        contentType: 'image/png',
      });

      // Backend verification against prod Supabase (exact same contract as iOS & Android)
      const decks = await fetchDeckList(user.sbHeaders);
      const deckNames = decks.map(d => d.name).sort();
      expect(deckNames).toEqual(['Biology Genetics', 'Spanish Verbs']);

      const bioDeck = decks.find(d => d.name === 'Biology Genetics');
      const spanishDeck = decks.find(d => d.name === 'Spanish Verbs');
      expect(bioDeck?.topic).toBe('medicine');

      const orgRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_library_organization`, {
        method: 'POST',
        headers: user.sbHeaders,
        body: JSON.stringify({ p_expected_user_id: user.supabaseUid }),
      });
      expect(orgRes.ok, `get_library_organization failed (${orgRes.status})`).toBe(true);
      const org = (await orgRes.json()) as {
        folders?: Array<{ name: string; deleted: boolean; version: number; emoji?: string | null; backgroundColor?: string | null }>;
        assignments?: Array<{ deckId: string; folderId: string | null; version: number }>;
      };

      const folders = org.folders || [];
      const activeFolders = folders.filter(f => !f.deleted);
      const deletedFolders = folders.filter(f => f.deleted);
      expect(activeFolders.map(f => f.name).sort()).toEqual(['Languages Hub', 'STEM Archive']);

      const stem = activeFolders.find(f => f.name === 'STEM Archive');
      expect(stem?.version ?? 0).toBeGreaterThanOrEqual(2);
      expect(stem?.emoji).toBe('🧪');
      expect(stem?.backgroundColor).toBe('indigo');
      expect(deletedFolders.some(f => f.name === 'Temp Folder')).toBe(true);

      const assignments = org.assignments || [];
      const matchAssign = (deck: typeof bioDeck) => assignments.find(
        a => a.deckId === deck?.firebase_id || a.deckId === deck?.deck_id || a.deckId === deck?.id,
      );
      const bioAssign = matchAssign(bioDeck);
      const spanishAssign = matchAssign(spanishDeck);
      expect(bioAssign?.folderId).toBeNull();
      expect(bioAssign?.version ?? 0).toBeGreaterThanOrEqual(2);
      expect(spanishAssign?.folderId).toBeNull();
      expect(spanishAssign?.version ?? 0).toBeGreaterThanOrEqual(3);

      await page.waitForTimeout(800);
    });
  } finally {
    try {
      const decks = await fetchDeckList(user.sbHeaders);
      const ops = decks.map((d, idx) => ({
        id: idx + 1,
        entity: 'deck',
        operation: 'delete',
        deck_id: d.deck_id || d.id,
        record_id: d.deck_id || d.id,
        payload: '{}',
      }));
      if (ops.length > 0) {
        await fetch(`${SUPABASE_URL}/functions/v1/bulk_sync`, {
          method: 'POST',
          headers: user.sbHeaders,
          body: JSON.stringify({ operations: ops }),
        }).catch(() => {});
      }
    } catch {
      // ignore cleanup failure
    }
    await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${FIREBASE_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: user.firebaseIdToken }),
    }).catch(() => {});
    await fetch(`${SUPABASE_URL}/functions/v1/delete_current_user`, {
      method: 'DELETE',
      headers: user.sbHeaders,
    }).catch(() => {});
  }
});
