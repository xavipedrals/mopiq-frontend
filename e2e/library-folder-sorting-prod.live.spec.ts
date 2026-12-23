import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test, expect, type Locator, type Page } from '@playwright/test';

/**
 * Production Library Folder Pinning, Drag Reordering & Sort Modes E2E (Web).
 *
 * Mirrors iOS LibraryFoldersUITests (releases/2.3.5 @ 61ee5d3d) 1:1:
 *   1. Pinning (inline button + folder menu), Move up/down, drag-and-drop reorder
 *      inside pinned section, cross-boundary drag (unpinned -> pinned adopts pin state),
 *      unpin, and full page reload persistence.
 *   2. Sort modes: Name (A–Z) natural numeric sort (Chapter 2 before Chapter 10) hiding
 *      pin buttons, Last updated (rename bubbles folder to top), Date created, and
 *      returning to Custom restoring exact custom order + pins.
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

async function createDisposableProdUser(tag: string) {
  const email = `mopiq-e2e-sort-${tag}-${Date.now()}-${randomUUID().slice(0, 8)}@example.com`;
  const password = `Pw!${randomUUID()}a9`;
  const name = 'Folder Sorting E2E Web';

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

async function deleteDisposableProdUser(user: Awaited<ReturnType<typeof createDisposableProdUser>>) {
  try {
    const now = new Date();
    const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0)).toISOString();
    const dayEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0)).toISOString();
    const listRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_user_deck_list_with_meta`, {
      method: 'POST',
      headers: user.sbHeaders,
      body: JSON.stringify({
        p_limit: 50,
        p_study_day_start: dayStart,
        p_study_day_end_exclusive: dayEnd,
        p_offset: 0,
      }),
    });
    if (listRes.ok) {
      const decks = (await listRes.json()) as Array<{ deck_id?: string; id?: string }>;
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
    }
    await fetch(`${SUPABASE_URL}/functions/v1/delete_current_account_v1`, {
      method: 'POST',
      headers: user.sbHeaders,
      body: JSON.stringify({}),
    }).catch(() => {});
  } finally {
    await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${FIREBASE_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: user.firebaseIdToken }),
    }).catch(() => {});
  }
}

async function signInAndEnsureLibraryReady(page: Page, user: Awaited<ReturnType<typeof createDisposableProdUser>>) {
  await page.addInitScript(({ fbUid, sbUid }) => {
    localStorage.setItem('mopiq-language', 'en');
    localStorage.setItem('mopiq-theme', 'light');
    localStorage.setItem('mopiq-analytics-consent', 'denied');
    localStorage.setItem(`mopiq.studyTutorial.${fbUid}`, 'complete');
    localStorage.setItem(`mopiq.studyTutorial.${sbUid}`, 'complete');
  }, { fbUid: user.firebaseUid, sbUid: user.supabaseUid });

  await page.goto('/login');
  await page.locator('input[type="email"]').fill(user.email);
  await page.locator('input[type="password"]').fill(user.password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/decks/, { timeout: 30_000 });

  // On an empty library Web hides the sidebar action bar until a deck exists;
  // create one starter deck via the empty-state CTA so the New Folder control appears.
  const newFolderBtn = page.getByTestId('library-new-folder');
  const emptyAddBtn = page.locator('main').getByRole('button', { name: 'Add a deck' });
  await expect(newFolderBtn.or(emptyAddBtn)).toBeVisible({ timeout: 20_000 });
  if (!(await newFolderBtn.isVisible())) {
    await emptyAddBtn.click();
    const dialog = page.locator('.sheet-root[role="dialog"]');
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await dialog.locator('button.option.create').click();
    const nameInput = dialog.locator('input[type="text"]');
    await expect(nameInput).toBeVisible({ timeout: 10_000 });
    await nameInput.fill('Starter Deck');
    await dialog.locator('button[type="submit"]').click();
    await expect(dialog).toBeHidden({ timeout: 25_000 });
    await expect(newFolderBtn).toBeVisible({ timeout: 20_000 });
  }
}

function folderRow(page: Page, name: string): Locator {
  return page.locator(`.sidebar .library-folder-row[data-folder-name="${name}"]`);
}

async function folderIdFor(page: Page, name: string): Promise<string> {
  const row = folderRow(page, name);
  await expect(row).toBeVisible({ timeout: 15_000 });
  const testId = await row.getAttribute('data-testid');
  if (!testId || !testId.startsWith('library-folder-')) {
    throw new Error(`Missing library-folder-* testid for "${name}"`);
  }
  return testId.slice('library-folder-'.length);
}

async function createManualFolder(page: Page, name: string) {
  await page.getByTestId('library-new-folder').click();
  const sheet = page.getByTestId('library-folder-sheet');
  await expect(sheet).toBeVisible({ timeout: 10_000 });
  await sheet.getByTestId('library-folder-name-input').fill(name);
  await sheet.getByTestId('library-appearance-manual').click();
  await sheet.getByTestId('library-save-folder').click();
  await expect(sheet).toBeHidden({ timeout: 20_000 });
  await expect(folderRow(page, name)).toBeVisible({ timeout: 15_000 });
}

async function assertFolderOrder(page: Page, expectedNames: string[]) {
  await expect
    .poll(
      async () => page.locator('.sidebar .library-folder-row').evaluateAll((els) =>
        els.map((el) => el.getAttribute('data-folder-name') || ''),
      ),
      { timeout: 10_000 },
    )
    .toEqual(expectedNames);
}

async function selectSortMode(page: Page, modeId: string, expectedPill: string) {
  const pill = page.getByTestId('library-folder-sort-menu');
  await expect(pill).toBeVisible({ timeout: 10_000 });
  await pill.click();
  const option = page.getByTestId(`library-folder-sort-option-${modeId}`);
  await expect(option).toBeVisible({ timeout: 10_000 });
  await option.click();
  await expect(pill).toContainText(expectedPill, { timeout: 10_000 });
}

async function dragFolderOnto(page: Page, sourceName: string, targetName: string, toBottomHalf: boolean) {
  const sourceId = await folderIdFor(page, sourceName);
  const handle = page.getByTestId(`library-folder-drag-${sourceId}`);
  const target = folderRow(page, targetName);
  await expect(handle).toBeVisible({ timeout: 10_000 });
  await expect(target).toBeVisible({ timeout: 10_000 });
  const targetBox = await target.boundingBox();
  if (!targetBox) throw new Error(`Missing bounding box for target folder "${targetName}"`);
  await handle.dragTo(target, {
    targetPosition: {
      x: Math.max(8, Math.round(targetBox.width * 0.35)),
      y: Math.max(4, Math.round(targetBox.height * (toBottomHalf ? 0.8 : 0.2))),
    },
  });
}

test.describe.configure({ mode: 'serial' });
test.setTimeout(240_000);

test('Prod Folder Pinning, Drag Reordering & Custom Ordering Persists Across Reload (Web)', async ({ page }) => {
  test.skip(
    process.env.E2E_LIBRARY_FOLDER_SORTING_PROD !== '1' && process.env.E2E_RELEASE_PROD !== '1',
    'Production Folder Sorting E2E only; run with E2E_LIBRARY_FOLDER_SORTING_PROD=1.',
  );

  const user = await createDisposableProdUser('pin');
  try {
    await signInAndEnsureLibraryReady(page, user);

    for (const name of ['Zeta', 'Alpha', 'Chapter 10', 'Chapter 2']) {
      await createManualFolder(page, name);
    }

    await expect(page.getByTestId('library-folder-sort-menu')).toContainText('Custom');
    await assertFolderOrder(page, ['Zeta', 'Alpha', 'Chapter 10', 'Chapter 2']);

    // Pin via inline pin button: Chapter 2 moves to the top with Pinned badge.
    const ch2Id = await folderIdFor(page, 'Chapter 2');
    await page.getByTestId(`library-folder-pin-${ch2Id}`).click();
    await assertFolderOrder(page, ['Chapter 2', 'Zeta', 'Alpha', 'Chapter 10']);
    await expect(folderRow(page, 'Chapter 2')).toHaveAttribute('data-pinned', 'true');
    await expect(page.getByTestId(`library-folder-pinned-badge-${ch2Id}`)).toContainText('Pinned');
    await expect(page.getByTestId(`library-folder-pin-${ch2Id}`)).toHaveAttribute('aria-label', 'Unpin folder');

    // Pin a second folder via folder menu: Alpha enters pinned section before Chapter 2.
    const alphaId = await folderIdFor(page, 'Alpha');
    await page.getByTestId(`library-folder-menu-${alphaId}`).click();
    await page.getByTestId('library-menu-pin').click();
    await assertFolderOrder(page, ['Alpha', 'Chapter 2', 'Zeta', 'Chapter 10']);

    // Move up via folder menu inside unpinned section: Chapter 10 moves above Zeta.
    const ch10Id = await folderIdFor(page, 'Chapter 10');
    await page.getByTestId(`library-folder-menu-${ch10Id}`).click();
    await page.getByTestId('library-menu-move-up').click();
    await assertFolderOrder(page, ['Alpha', 'Chapter 2', 'Chapter 10', 'Zeta']);

    // Drag-and-drop reorder inside pinned section: Chapter 2 above Alpha.
    await dragFolderOnto(page, 'Chapter 2', 'Alpha', false);
    await assertFolderOrder(page, ['Chapter 2', 'Alpha', 'Chapter 10', 'Zeta']);

    // Drag unpinned folder onto pinned section: Zeta becomes pinned at top, then unpin returns it.
    await dragFolderOnto(page, 'Zeta', 'Chapter 2', false);
    await assertFolderOrder(page, ['Zeta', 'Chapter 2', 'Alpha', 'Chapter 10']);
    await expect(folderRow(page, 'Zeta')).toHaveAttribute('data-pinned', 'true');

    const zetaId = await folderIdFor(page, 'Zeta');
    await page.getByTestId(`library-folder-pin-${zetaId}`).click();
    await assertFolderOrder(page, ['Chapter 2', 'Alpha', 'Chapter 10', 'Zeta']);

    // Full page reload preserves custom order and pins.
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('library-folder-sort-menu')).toContainText('Custom', { timeout: 20_000 });
    await assertFolderOrder(page, ['Chapter 2', 'Alpha', 'Chapter 10', 'Zeta']);
    await expect(folderRow(page, 'Chapter 2')).toHaveAttribute('data-pinned', 'true');
    await expect(folderRow(page, 'Alpha')).toHaveAttribute('data-pinned', 'true');
  } finally {
    await deleteDisposableProdUser(user);
  }
});

test('Prod Folder Sort Modes (Name, Last Updated, Created) & Restore Custom (Web)', async ({ page }) => {
  test.skip(
    process.env.E2E_LIBRARY_FOLDER_SORTING_PROD !== '1' && process.env.E2E_RELEASE_PROD !== '1',
    'Production Folder Sorting E2E only; run with E2E_LIBRARY_FOLDER_SORTING_PROD=1.',
  );

  const user = await createDisposableProdUser('modes');
  try {
    await signInAndEnsureLibraryReady(page, user);

    for (const name of ['Zeta', 'Chapter 10', 'Alpha', 'Chapter 2']) {
      await createManualFolder(page, name);
    }

    // Establish a distinct custom order + pin before switching sort modes.
    const alphaId = await folderIdFor(page, 'Alpha');
    await page.getByTestId(`library-folder-pin-${alphaId}`).click();
    const ch2Id = await folderIdFor(page, 'Chapter 2');
    await page.getByTestId(`library-folder-menu-${ch2Id}`).click();
    await page.getByTestId('library-menu-move-up').click();
    await assertFolderOrder(page, ['Alpha', 'Zeta', 'Chapter 2', 'Chapter 10']);

    // 1. Name (A–Z): natural numeric sort puts Chapter 2 before Chapter 10 and hides pin buttons.
    await selectSortMode(page, 'name', 'A–Z');
    await assertFolderOrder(page, ['Alpha', 'Chapter 2', 'Chapter 10', 'Zeta']);
    await expect(page.locator('[data-testid^="library-folder-pin-"]')).toHaveCount(0);

    // 2. Last updated: newest folder first, and renaming Zeta bubbles it to the top.
    await selectSortMode(page, 'lastUpdated', 'Last updated');
    await assertFolderOrder(page, ['Chapter 2', 'Alpha', 'Chapter 10', 'Zeta']);

    const zetaId = await folderIdFor(page, 'Zeta');
    await page.getByTestId(`library-folder-menu-${zetaId}`).click();
    await page.locator('.lib-menu-panel[role="menu"]').getByRole('menuitem', { name: 'Rename folder' }).click();
    const sheet = page.getByTestId('library-folder-sheet');
    await expect(sheet).toBeVisible({ timeout: 10_000 });
    await sheet.getByTestId('library-folder-name-input').fill('Zeta Updated');
    await sheet.getByTestId('library-save-folder').click();
    await expect(sheet).toBeHidden({ timeout: 20_000 });
    await assertFolderOrder(page, ['Zeta Updated', 'Chapter 2', 'Alpha', 'Chapter 10']);

    // 3. Date created: strict creation order regardless of pins or edits.
    await selectSortMode(page, 'created', 'Created');
    await assertFolderOrder(page, ['Zeta Updated', 'Chapter 10', 'Alpha', 'Chapter 2']);

    // 4. Switching back to Custom restores exact custom order and pins.
    await selectSortMode(page, 'custom', 'Custom');
    await assertFolderOrder(page, ['Alpha', 'Zeta Updated', 'Chapter 2', 'Chapter 10']);
    await expect(folderRow(page, 'Alpha')).toHaveAttribute('data-pinned', 'true');
    await expect(page.getByTestId(`library-folder-pin-${alphaId}`)).toHaveAttribute('aria-label', 'Unpin folder');
  } finally {
    await deleteDisposableProdUser(user);
  }
});
