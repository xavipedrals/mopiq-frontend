import { existsSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { test, expect, type Page, type Response } from '@playwright/test';
import { DisposableAccount } from './support/disposable-account';

const NORMAL_APKG_PATH =
  process.env.E2E_NORMAL_APKG_PATH ||
  '/Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend/e2e/anki-rendering/Mopiq-Anki-Rendering-Corpus.apkg';
const MULTI_ROOT_APKG_PATH =
  process.env.E2E_MULTI_ROOT_APKG_PATH ||
  '/Users/xavierpedralscamprubi/iosProjects/mopiq/AnkiUITests/MultiRootSubjectsFixture.apkg';

const supabaseSource = readFileSync(new URL('../src/supabaseInit.js', import.meta.url), 'utf8');
function requiredMatch(source: string, pattern: RegExp): string {
  const value = source.match(pattern)?.[1];
  if (!value) throw new Error('Could not read public Supabase config from src/supabaseInit.js');
  return value;
}
const SUPABASE_URL = requiredMatch(supabaseSource, /supabaseUrl\s*=\s*(?:[^'"\n]*\?\?\s*)?["']([^"']+)/).replace(/\/$/, '');
const SUPABASE_ANON_KEY = requiredMatch(supabaseSource, /supabaseAnonKey\s*=\s*(?:[^'"\n]*\?\?\s*)?["']([^"']+)/);

async function readSupabaseAccessTokenFromPage(page: Page): Promise<string> {
  return page.evaluate(() => {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i) || '';
      if (!key.startsWith('sb-') || !key.endsWith('-auth-token')) continue;
      try {
        const parsed = JSON.parse(localStorage.getItem(key) || '{}') as { access_token?: string };
        if (parsed.access_token) return parsed.access_token;
      } catch {
        // ignore
      }
    }
    return '';
  });
}

async function deleteDeckViaBulkSync(token: string, deckId: string): Promise<void> {
  if (!token || !deckId) return;
  await fetch(`${SUPABASE_URL}/functions/v1/bulk_sync`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      operations: [
        {
          id: 1,
          entity: 'deck',
          operation: 'delete',
          deck_id: deckId,
          record_id: deckId,
          payload: {},
          client_updated_at: new Date().toISOString(),
        },
      ],
    }),
  }).catch(() => {});
}

async function completeWebOnboarding(page: Page): Promise<void> {
  await expect(page).toHaveURL(/\/onboarding/, { timeout: 60_000 });
  await page.getByRole('button', { name: /Let’s go|Let's go/i }).click();
  await page.locator('.ob-row').filter({ hasText: /language/i }).first().click();
  await page.locator('.ob-lang-row').filter({ hasText: /Spanish/i }).first().click();
  await page.locator('.ob-row').first().click();
  await page.locator('.ob-row').first().click();
  await page.getByRole('button', { name: /^Continue$/i }).click();
  await page.getByRole('button', { name: /^Continue$/i }).click();
  await page.getByRole('button', { name: /^Continue$/i }).click();
  await page.locator('.ob-row').first().click();
  await page.getByRole('button', { name: /^Continue$/i }).click();
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: /^Continue$/i }).click();
  await page.getByRole('button', { name: /^Continue$/i }).click();
  await expect(page).toHaveURL(/\/decks/, { timeout: 60_000 });
}

async function signUpDisposableFreeUser(page: Page, disposable: DisposableAccount): Promise<void> {
  page.on('response', disposable.observe);
  await page.goto('/');
  await page.getByRole('button', { name: 'Sign in', exact: true }).first().click();
  const login = page.getByRole('dialog', { name: /Log in/i });
  await expect(login).toBeVisible({ timeout: 15_000 });
  await login.getByRole('button', { name: /Need an account\? Register/i }).click();
  const signup = page.getByRole('dialog', { name: /Create account/i });
  await expect(signup).toBeVisible({ timeout: 15_000 });
  await signup.getByLabel('Name', { exact: true }).fill(disposable.name);
  await signup.getByLabel('Email', { exact: true }).fill(disposable.email);
  await signup.getByLabel(/Password/i).fill(disposable.password);
  await signup.getByRole('button', { name: 'Create account', exact: true }).click();
  await completeWebOnboarding(page);
  await disposable.ready();
  await expect(page.getByRole('button', { name: /Add a deck/i })).toBeVisible({ timeout: 30_000 });
}

async function importApkgAndOpenDeck(page: Page, apkgPath: string, expectedCards: number): Promise<string> {
  await page.goto('/decks');
  await expect(page.getByRole('button', { name: /Add a deck/i })).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: /Add a deck/i }).click();
  await page.locator('button.option.magic').click();
  await page.locator('button.magic-row').filter({ hasText: /^Anki$/i }).click();

  const importStartedPromise = page.waitForResponse(
    (res: Response) => res.url().includes('/functions/v1/import_anki_package') && res.request().method() === 'POST',
    { timeout: 120_000 },
  );

  await page.locator('.file-drop input[type="file"]').setInputFiles(apkgPath);
  const progress = page.locator('.anki-progress');
  const importBtn = page.getByRole('button', { name: /^Import deck$/i });
  await expect
    .poll(
      async () => {
        if (await progress.isVisible().catch(() => false)) return 'progress';
        if (await importBtn.isVisible().catch(() => false)) return 'review';
        return 'waiting';
      },
      { timeout: 30_000 },
    )
    .not.toBe('waiting');
  if (await importBtn.isVisible().catch(() => false)) {
    await page.waitForTimeout(500);
    await importBtn.click();
  }
  await expect(progress).toBeVisible({ timeout: 30_000 });

  const importRes = await importStartedPromise;
  expect([200, 202], `import_anki_package failed for ${basename(apkgPath)} (${importRes.status()})`).toContain(importRes.status());
  const importBody = (await importRes.json()) as { deckId?: string };
  const deckId = String(importBody.deckId || '');
  expect(deckId, 'import_anki_package must return deckId').not.toBe('');

  const hero = progress.locator('.hero-art');
  await expect
    .poll(
      async () => {
        const visible = await progress.isVisible().catch(() => false);
        if (!visible) {
          return new RegExp(`/decks/${deckId}`).test(page.url()) ? 'done' : 'pending';
        }
        const state = await hero.getAttribute('data-hero').catch(() => null);
        if (state === 'error' || state === 'plus') {
          const title = (await progress.locator('.ap-title').textContent().catch(() => ''))?.trim() || '';
          throw new Error(`Expected successful APKG import, got data-hero="${state}": ${title}`);
        }
        return state || 'pending';
      },
      { timeout: 180_000, intervals: [500, 1000, 2000] },
    )
    .toBe('done');

  await page.waitForTimeout(700);
  const openDeckBtn = progress.locator('button.cta-btn');
  if (await openDeckBtn.isVisible().catch(() => false)) {
    await openDeckBtn.click();
  }
  await expect(progress).toBeHidden({ timeout: 30_000 });
  await expect(page).toHaveURL(new RegExp(`/decks/${deckId}`), { timeout: 60_000 });
  await expect(page.locator('section.folders')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.cards-head h2')).toContainText(String(expectedCards), { timeout: 30_000 });
  return deckId;
}

test('Web E2E: Normal single-root vs multi-parent root APKG import folder hierarchy & scoping', async ({ page, request }) => {
  test.skip(
    process.env.E2E_MULTI_ROOT_PROD !== '1',
    'Opt-in live production E2E; set E2E_MULTI_ROOT_PROD=1.',
  );
  if (!existsSync(NORMAL_APKG_PATH)) throw new Error(`Missing normal APKG fixture: ${NORMAL_APKG_PATH}`);
  if (!existsSync(MULTI_ROOT_APKG_PATH)) throw new Error(`Missing multi-root APKG fixture: ${MULTI_ROOT_APKG_PATH}`);

  const disposable = new DisposableAccount(request);
  const createdDeckIds: string[] = [];
  let capturedAccessToken = '';

  page.on('response', (res: Response) => {
    if (res.url().includes('getSupabaseTokensV1') && res.ok()) {
      void res.json().then((data) => {
        const session = data?.result || data?.data;
        if (session?.access_token) capturedAccessToken = session.access_token;
      }).catch(() => {});
    }
  });

  await page.addInitScript(() => {
    localStorage.setItem('mopiq-language', 'en');
    localStorage.setItem('mopiq-theme', 'light');
    localStorage.setItem('mopiq-analytics-consent', 'denied');
  });

  try {
    await test.step('1. Sign up disposable Free user', async () => {
      await signUpDisposableFreeUser(page, disposable);
      if (!capturedAccessToken) capturedAccessToken = await readSupabaseAccessTokenFromPage(page);
      expect(capturedAccessToken).not.toBe('');
    });

    await test.step('2. Import normal single-root APKG and verify direct subfolder view', async () => {
      const deckId = await importApkgAndOpenDeck(page, NORMAL_APKG_PATH, 49);
      createdDeckIds.push(deckId);

      const foldersSection = page.locator('section.folders');
      await foldersSection.scrollIntoViewIfNeeded();
      await page.waitForTimeout(800);

      // Single-root deck shows direct subfolders at root, and hides empty Default.
      await expect(foldersSection.locator('.folder-title', { hasText: /^01 Basic$/ })).toBeVisible({ timeout: 20_000 });
      await expect(foldersSection.locator('.folder-title', { hasText: /^02 Cloze$/ })).toBeVisible();
      await expect(foldersSection.locator('.folder-title', { hasText: /^06 Templates & Filters$/ })).toBeVisible();
      await expect(foldersSection.locator('.folder-title', { hasText: /^Default$/ })).toHaveCount(0);
      await expect(foldersSection.locator('.folder-title', { hasText: /^Mopiq Anki Rendering Corpus$/ })).toHaveCount(0);

      // Verify cumulative count on parent subfolder (06 Templates & Filters = 4 direct + 1 nested = 5 cards).
      const templatesRow = foldersSection.locator('.folder-row', { hasText: '06 Templates & Filters' });
      await expect(templatesRow.locator('.folder-count')).toContainText('5', { timeout: 15_000 });
      await page.waitForTimeout(900);

      // Open subfolder -> verify scoped count & nested child -> return to deck root.
      await templatesRow.locator('button.folder-main').click();
      await expect(page).toHaveURL(/\?folder=/, { timeout: 15_000 });
      await expect(page.locator('.cards-head h2')).toContainText('5', { timeout: 15_000 });
      await expect(foldersSection.locator('.folder-title', { hasText: /^Languages$/ })).toBeVisible({ timeout: 15_000 });
      await page.waitForTimeout(900);

      await page.locator('button.folder-back').click();
      await expect(page).not.toHaveURL(/\?folder=/, { timeout: 15_000 });
      await expect(page.locator('.cards-head h2')).toContainText('49', { timeout: 15_000 });
      await page.waitForTimeout(700);
    });

    await test.step('3. Import multi-parent root APKG and verify all top-level branches & scoping', async () => {
      const deckId = await importApkgAndOpenDeck(page, MULTI_ROOT_APKG_PATH, 7);
      createdDeckIds.push(deckId);

      const foldersSection = page.locator('section.folders');
      await foldersSection.scrollIntoViewIfNeeded();
      await page.waitForTimeout(900);

      // Multi-root deck exposes ALL 3 top-level subjects and hides empty localized "Par défaut" (id=1).
      const chimieRow = foldersSection.locator('.folder-row', { hasText: 'Chimie PC*' });
      const mathRow = foldersSection.locator('.folder-row', { hasText: 'Math PC*' });
      const physiqueRow = foldersSection.locator('.folder-row', { hasText: 'Physique PC*' });
      await expect(chimieRow).toBeVisible({ timeout: 20_000 });
      await expect(mathRow).toBeVisible();
      await expect(physiqueRow).toBeVisible();
      await expect(foldersSection.locator('.folder-title', { hasText: /Par d[eé]faut/i })).toHaveCount(0);

      // Verify cumulative counts on depth-0 branches (Chimie PC* has 0 direct cards, 3 across 2 subfolders).
      await expect(chimieRow.locator('.folder-count')).toContainText('3', { timeout: 15_000 });
      await expect(mathRow.locator('.folder-count')).toContainText('2', { timeout: 15_000 });
      await expect(physiqueRow.locator('.folder-count')).toContainText('2', { timeout: 15_000 });
      await page.waitForTimeout(1000);

      // Open depth-0 subject Chimie PC* -> verify scoped cards (3) + 2 subfolders.
      await chimieRow.locator('button.folder-main').click();
      await expect(page).toHaveURL(/\?folder=/, { timeout: 15_000 });
      await expect(page.locator('.cards-head h2')).toContainText('3', { timeout: 15_000 });
      await expect(foldersSection.locator('.folder-title', { hasText: /^Chimie Générale$/ })).toBeVisible({ timeout: 15_000 });
      await expect(foldersSection.locator('.folder-title', { hasText: /^Chimie Organique$/ })).toBeVisible();
      await page.waitForTimeout(900);

      // Drill into depth-1 subfolder Chimie Générale -> verify scoped cards (2) & back label is Chimie PC*.
      await foldersSection.locator('.folder-row', { hasText: 'Chimie Générale' }).locator('button.folder-main').click();
      await expect(page.locator('.cards-head h2')).toContainText('2', { timeout: 15_000 });
      await expect(page.locator('button.folder-back')).toContainText('Chimie PC*', { timeout: 15_000 });
      await page.waitForTimeout(800);

      // Back once -> returns to Chimie PC* (3 cards), NOT collection root.
      await page.locator('button.folder-back').click();
      await expect(page.locator('.cards-head h2')).toContainText('3', { timeout: 15_000 });
      await expect(page).toHaveURL(/\?folder=/, { timeout: 15_000 });
      await page.waitForTimeout(700);

      // Back again -> returns to collection root (7 cards) with all 3 subjects visible.
      await page.locator('button.folder-back').click();
      await expect(page).not.toHaveURL(/\?folder=/, { timeout: 15_000 });
      await expect(page.locator('.cards-head h2')).toContainText('7', { timeout: 15_000 });
      await expect(chimieRow).toBeVisible();
      await expect(physiqueRow).toBeVisible();
      await expect(mathRow).toBeVisible();
      await page.waitForTimeout(700);

      // Open second top-level subject Physique PC* -> verify 2 cards & Optique subfolder.
      await physiqueRow.locator('button.folder-main').click();
      await expect(page.locator('.cards-head h2')).toContainText('2', { timeout: 15_000 });
      await expect(foldersSection.locator('.folder-title', { hasText: /^Optique$/ })).toBeVisible({ timeout: 15_000 });
      await page.waitForTimeout(900);

      // Open Browse Filters -> Search in folder picker -> verify all 3 depth-0 subjects appear under collection root.
      await page.getByRole('button', { name: /Filters/i }).click();
      const filterDialog = page.locator('.browse-filter-dialog');
      await expect(filterDialog).toBeVisible({ timeout: 15_000 });
      await filterDialog.locator('button.folder-trigger').click();
      const pickerDialog = page.locator('.folder-picker-dialog');
      await expect(pickerDialog).toBeVisible({ timeout: 15_000 });
      await expect(pickerDialog.locator('.folder-choice-button', { hasText: 'Chimie PC*' })).toBeVisible();
      await expect(pickerDialog.locator('.folder-choice-button', { hasText: 'Math PC*' })).toBeVisible();
      await expect(pickerDialog.locator('.folder-choice-button', { hasText: 'Physique PC*' })).toBeVisible();
      await expect(pickerDialog.locator('.folder-choice-button', { hasText: /Par d[eé]faut/i })).toHaveCount(0);
      await page.waitForTimeout(1000);

      // Pick Math PC* from the filter folder picker -> save -> close filters -> verify scoped to 2 cards.
      await pickerDialog.locator('.folder-choice-button', { hasText: 'Math PC*' }).click();
      await pickerDialog.getByRole('button', { name: /^Save$/i }).click();
      await expect(pickerDialog).toBeHidden({ timeout: 10_000 });
      await filterDialog.getByRole('button', { name: /^Done$/i }).click();
      await expect(filterDialog).toBeHidden({ timeout: 10_000 });
      await expect(page.locator('.cards-head h2')).toContainText('2', { timeout: 15_000 });
      await page.waitForTimeout(900);
    });
  } finally {
    const token = capturedAccessToken || (await readSupabaseAccessTokenFromPage(page).catch(() => ''));
    for (const deckId of createdDeckIds) {
      await deleteDeckViaBulkSync(token, deckId);
    }
    await disposable.cleanup();
  }
});
