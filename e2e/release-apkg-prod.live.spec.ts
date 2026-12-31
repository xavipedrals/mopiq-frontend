import { createHash, randomUUID } from 'node:crypto';
import { closeSync, existsSync, mkdtempSync, openSync, readFileSync, rmSync, writeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { test, expect, type Page, type Request, type Response, type TestInfo } from '@playwright/test';
import { DisposableAccount } from './support/disposable-account';

const DEFAULT_SUPPORT_ENV_PATH = '/Users/xavierpedralscamprubi/iosProjects/mopiq/customScripts/mopiq_support_tools/.env';
const firebaseSource = readFileSync(new URL('../src/firebaseInit.js', import.meta.url), 'utf8');

const DEFAULT_FREE_OK_APKG_PATH = resolve(
  new URL('./anki-rendering/Mopiq-Anki-Rendering-Corpus.apkg', import.meta.url).pathname,
);
const DEFAULT_FREE_OK_EXPECTED_CARDS = 49;
const DEFAULT_FREE_OK_SEARCH_QUERY = 'proportional';

const DEFAULT_OVER_LIMIT_APKG_PATH = '/Users/xavierpedralscamprubi/Downloads/Captain Hook Anki Deck.apkg';
const DEFAULT_OVER_LIMIT_EXPECTED_CARDS = 7001;
const DEFAULT_OVER_LIMIT_SEARCH_QUERY = "Hooke's law";

const supabaseSource = readFileSync(new URL('../src/supabaseInit.js', import.meta.url), 'utf8');
function requiredMatch(source: string, pattern: RegExp): string {
  const value = source.match(pattern)?.[1];
  if (!value) throw new Error('Could not read public Supabase config from src/supabaseInit.js');
  return value;
}
const SUPABASE_URL = requiredMatch(supabaseSource, /supabaseUrl\s*=\s*(?:[^'"\n]*\?\?\s*)?["']([^"']+)/).replace(/\/$/, '');
const SUPABASE_ANON_KEY = requiredMatch(supabaseSource, /supabaseAnonKey\s*=\s*(?:[^'"\n]*\?\?\s*)?["']([^"']+)/);
const FIREBASE_API_KEY = requiredMatch(firebaseSource, /apiKey:\s*["']([^"']+)/);
const FIREBASE_PROJECT_ID = requiredMatch(firebaseSource, /projectId:\s*["']([^"']+)/);

async function supabaseRpc<T>(token: string, fn: string, params: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`RPC ${fn} failed (${res.status}): ${text.slice(0, 400)}`);
  }
  return (text ? JSON.parse(text) : null) as T;
}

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

async function deleteDeckFallbackViaBulkSync(token: string, deckId: string): Promise<void> {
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

async function signInPremiumUser(page: Page): Promise<void> {
  await page.goto('/decks');
  const addDeckBtn = page.getByRole('button', { name: /Add a deck/i });
  const loginDialog = page.getByRole('dialog', { name: /Log in/i });
  const signInBtn = page.getByRole('button', { name: /Sign in/i }).first();

  await expect
    .poll(
      async () => {
        if (await addDeckBtn.isVisible().catch(() => false)) return 'signed_in';
        if (await loginDialog.isVisible().catch(() => false)) return 'login_dialog';
        if (await signInBtn.isVisible().catch(() => false)) return 'sign_in_btn';
        return 'loading';
      },
      { timeout: 30_000 },
    )
    .not.toBe('loading');

  if (!(await addDeckBtn.isVisible().catch(() => false))) {
    const email = process.env.E2E_ANKI_EMAIL || '';
    const password = process.env.E2E_ANKI_PASSWORD || '';
    if (email && password) {
      if (!(await loginDialog.isVisible().catch(() => false))) {
        await signInBtn.click();
      }
      await expect(loginDialog).toBeVisible({ timeout: 15_000 });
      await loginDialog.getByLabel(/Email/i).fill(email);
      await loginDialog.getByLabel(/Password/i).fill(password);
      await loginDialog.getByRole('button', { name: /Log in|Sign in/i }).click();
      await expect(loginDialog).toBeHidden({ timeout: 60_000 });
      await page.waitForTimeout(600);
      if (/\/onboarding/.test(page.url())) {
        await completeWebOnboarding(page);
      }
      await expect(addDeckBtn).toBeVisible({ timeout: 60_000 });
    } else if (process.env.E2E_MANUAL_LOGIN === '1') {
      await expect(addDeckBtn).toBeVisible({ timeout: 180_000 });
    } else {
      throw new Error(
        'Not signed in for Premium release E2E. Provide E2E_ANKI_EMAIL & E2E_ANKI_PASSWORD, E2E_STORAGE_STATE, or E2E_MANUAL_LOGIN=1.',
      );
    }
  }
}

async function selectApkgAndStartImport(page: Page, apkgPath: string): Promise<void> {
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
    if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(700);
    await importBtn.click();
  }
  await expect(progress).toBeVisible({ timeout: 30_000 });
}

async function runSuccessfulApkgImportFlow(options: {
  page: Page;
  testInfo: TestInfo;
  label: string;
  apkgPath: string;
  expectedCards: number;
  searchQuery: string;
  uploadTimeoutMs: number;
  importTimeoutMs: number;
  expectMultiChunk?: boolean;
  signIn: () => Promise<void>;
}) {
  const { page, testInfo, label, apkgPath, expectedCards, searchQuery, uploadTimeoutMs, importTimeoutMs } = options;
  if (!existsSync(apkgPath)) {
    throw new Error(`Release E2E APKG not found at ${apkgPath}`);
  }

  const badResponses: Array<{ status: number; url: string }> = [];
  const consoleErrors: string[] = [];
  let capturedAccessToken = '';
  let capturedDeckId = '';
  let gcsPutCount = 0;
  let tusPatchCount = 0;
  let deckCleanedUp = false;

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('response', (res: Response) => {
    const url = res.url();
    const status = res.status();
    if (url.includes('getSupabaseTokensV1') && res.ok()) {
      void res.json().then((data) => {
        const session = data?.result || data?.data;
        if (session?.access_token) capturedAccessToken = session.access_token;
      }).catch(() => {});
    }
    if (url.includes('storage.googleapis.com') && res.request().method() === 'PUT' && (res.ok() || status === 308)) {
      gcsPutCount += 1;
    }
    if (url.includes('/storage/v1/upload/resumable') && res.request().method() === 'PATCH' && res.ok()) {
      tusPatchCount += 1;
    }
    if (url.includes('/functions/v1/import_anki_package') && res.request().method() === 'POST') {
      void res.json().then((data) => {
        if (data?.deckId) capturedDeckId = String(data.deckId);
      }).catch(() => {});
    }
    if (status === 429 || (status >= 400 && url.includes('/storage/v1/object/sign/deck-media/'))) {
      badResponses.push({ status, url: url.slice(0, 180) });
    }
  });

  await page.addInitScript(() => {
    localStorage.setItem('mopiq-language', 'en');
    localStorage.setItem('mopiq-theme', 'light');
    localStorage.setItem('mopiq-analytics-consent', 'denied');
  });

  const timings: Record<string, number> = {};

  try {
    await test.step('1. Authenticate on Mopiq Web', async () => {
      const start = Date.now();
      await options.signIn();
      if (!capturedAccessToken) {
        capturedAccessToken = await readSupabaseAccessTokenFromPage(page);
      }
      expect(capturedAccessToken, 'Must have authenticated production Supabase token').not.toBe('');
      timings.login = (Date.now() - start) / 1000;
    });

    await test.step(`2. Upload ${basename(apkgPath)} via Web UI -> Cloud Run import`, async () => {
      const start = Date.now();
      await page.getByRole('button', { name: /Add a deck/i }).click();
      await page.locator('button.option.magic').click();
      await page.locator('button.magic-row').filter({ hasText: /^Anki$/i }).click();

      const importStartedPromise = page.waitForResponse(
        (res) => res.url().includes('/functions/v1/import_anki_package') && res.request().method() === 'POST',
        { timeout: uploadTimeoutMs },
      );

      await selectApkgAndStartImport(page, apkgPath);

      const importRes = await importStartedPromise;
      expect([200, 202], `import_anki_package must accept uploaded .apkg (got ${importRes.status()})`).toContain(importRes.status());
      const importBody = (await importRes.json()) as { deckId?: string };
      capturedDeckId = String(importBody.deckId || capturedDeckId);
      expect(capturedDeckId, 'import_anki_package must return deckId').not.toBe('');
      if (options.expectMultiChunk) {
        expect(
          gcsPutCount + tusPatchCount,
          `Over-limit .apkg must upload via multi-chunk resumable upload (gcs=${gcsPutCount}, tus=${tusPatchCount})`,
        ).toBeGreaterThanOrEqual(25);
      }

      const progress = page.locator('.anki-progress');
      const hero = progress.locator('.hero-art');
      await expect
        .poll(
          async () => {
            const visible = await progress.isVisible().catch(() => false);
            if (!visible) {
              return new RegExp(`/decks/${capturedDeckId}`).test(page.url()) ? 'done' : 'pending';
            }
            const state = await hero.getAttribute('data-hero').catch(() => null);
            if (state === 'error' || state === 'plus') {
              const title = (await progress.locator('.ap-title').textContent().catch(() => ''))?.trim() || '';
              throw new Error(`Expected successful APKG import, got data-hero="${state}": ${title}`);
            }
            return state || 'pending';
          },
          { timeout: importTimeoutMs, intervals: [500, 1000, 2000] },
        )
        .toBe('done');

      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(1000);
      const openDeckBtn = progress.locator('button.cta-btn');
      if (await openDeckBtn.isVisible().catch(() => false)) {
        await openDeckBtn.click();
      }
      await expect(progress).toBeHidden({ timeout: 30_000 });
      await expect(page).toHaveURL(new RegExp(`/decks/${capturedDeckId}`), { timeout: 60_000 });
      const cardCountPattern = new RegExp(`${expectedCards}|${expectedCards.toLocaleString('en-US')}`);
      await expect(page.locator('main').getByText(cardCountPattern).first()).toBeVisible({ timeout: 30_000 });
      timings.import = (Date.now() - start) / 1000;
    });

    await test.step('3. Verify online Browse + Search (browse_deck_cards_v2) and Card Viewer', async () => {
      const start = Date.now();
      await expect(page.locator('.card-row button.card-open').first()).toBeVisible({ timeout: 30_000 });
      const previewTexts = await page.locator('.card-row button.card-open').allInnerTexts();
      expect(previewTexts.length).toBeGreaterThan(0);
      for (const text of previewTexts) {
        expect(text, `Preview leaked &nbsp;: ${text.slice(0, 100)}`).not.toContain('&nbsp;');
        expect(text, `Preview leaked raw cloze: ${text.slice(0, 100)}`).not.toMatch(/\{\{c\d+::/i);
      }

      const browseRespPromise = page.waitForResponse(
        (res) => res.url().includes('/rest/v1/rpc/browse_deck_cards_v2') && res.status() === 200,
        { timeout: 20_000 },
      );
      const searchBox = page.locator('main input[type="search"]').first();
      await expect(searchBox).toBeVisible({ timeout: 15_000 });
      await searchBox.fill(searchQuery);
      await browseRespPromise;
      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(500);

      const firstCardBtn = page.locator('.card-row button.card-open').first();
      await expect(firstCardBtn).toBeVisible({ timeout: 15_000 });
      await firstCardBtn.click();

      const viewer = page.locator('.viewer-root');
      await expect(viewer).toBeVisible({ timeout: 15_000 });
      const viewerFrame = viewer.locator('iframe.viewer-frame');
      await expect(viewerFrame).toBeVisible({ timeout: 15_000 });
      await expect
        .poll(
          async () => {
            const handle = await viewerFrame.elementHandle();
            const frame = await handle?.contentFrame();
            if (!frame) return '';
            return frame.evaluate(() => document.body?.innerText?.trim() || '').catch(() => '');
          },
          { timeout: 15_000 },
        )
        .not.toBe('');
      const frameHandle = await viewerFrame.elementHandle();
      const frame = await frameHandle?.contentFrame();
      expect(frame, 'CardViewer iframe must exist').not.toBeNull();
      const frontText = await frame!.evaluate(() => document.body?.innerText || '');
      expect(frontText).not.toMatch(/\{\{c\d+::/i);
      const hintBtn = viewer.locator('button.hint');
      if (await hintBtn.isVisible().catch(() => false)) {
        await hintBtn.click();
      }
      await page.waitForTimeout(process.env.E2E_VIDEO === '1' ? 800 : 400);
      await viewer.locator('header button').first().click();
      timings.browseAndViewer = (Date.now() - start) / 1000;
    });

    await test.step('4. Study 1 card and submit rating to production backend', async () => {
      const start = Date.now();
      await page.goto(`/decks/${capturedDeckId}/study`);
      const tutorial = page.locator('.tutorial-root');
      const studyFrame = page.locator('iframe.card-frame');
      await expect
        .poll(
          async () => {
            if (await tutorial.isVisible().catch(() => false)) return 'tutorial';
            if (await studyFrame.isVisible().catch(() => false)) return 'study';
            return 'loading';
          },
          { timeout: 30_000 },
        )
        .not.toBe('loading');
      if (await tutorial.isVisible().catch(() => false)) {
        await tutorial.getByRole('button', { name: /Skip/i }).click();
        await expect(tutorial).toBeHidden({ timeout: 10_000 });
      }
      await expect(studyFrame).toBeVisible({ timeout: 30_000 });
      await expect
        .poll(async () => (await studyFrame.getAttribute('srcdoc')) || '', { timeout: 20_000 })
        .not.toContain('{{c1::');

      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(600);
      await page.getByRole('button', { name: /Show answer/i }).click();
      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(700);
      const reviewRespPromise = page.waitForResponse(
        (res) => res.url().includes('/functions/v1/bulk_sync') && res.ok(),
        { timeout: 30_000 },
      );
      await page.locator('button.grade.good').click();
      await reviewRespPromise;
      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(600);
      await testInfo.attach(`web-release-prod-${label}-study`, { body: await page.screenshot(), contentType: 'image/png' });
      timings.studyReview = (Date.now() - start) / 1000;
    });

    await test.step('4b. Filtered Study (custom_study_selection_v1) via UI -> study 2 cards -> results', async () => {
      const start = Date.now();
      await page.goto(`/decks/${capturedDeckId}`);
      await page.getByRole('button', { name: /^Study$/i }).click();
      const modeDialog = page.getByRole('dialog');
      await expect(modeDialog).toBeVisible({ timeout: 15_000 });
      await modeDialog.locator('button.option-wrap', { hasText: /Custom study/i }).click();

      const setupDialog = page.locator('.custom-study-root');
      await expect(setupDialog).toBeVisible({ timeout: 15_000 });
      const selectionCountPromise = page.waitForResponse(
        (res) => res.url().includes('/rest/v1/rpc/custom_study_selection_v1') && res.status() === 200,
        { timeout: 20_000 },
      );
      await setupDialog.locator('button.study-option', { hasText: /Choose your cards/i }).click();
      await selectionCountPromise;

      const limitSelect = setupDialog.locator('select').last();
      await limitSelect.selectOption('custom');
      await setupDialog.locator('input[type="number"]').fill('2');

      const startBtn = setupDialog.locator('button.filter-start');
      await expect(startBtn).toBeEnabled({ timeout: 15_000 });
      const selectionIdsPromise = page.waitForResponse(
        (res) => res.url().includes('/rest/v1/rpc/custom_study_selection_v1') && res.status() === 200,
        { timeout: 20_000 },
      );
      await startBtn.click();
      await selectionIdsPromise;

      await expect(page).toHaveURL(new RegExp(`/decks/${capturedDeckId}/study\\?custom=`), { timeout: 20_000 });
      const studyFrame = page.locator('iframe.card-frame');
      await expect(studyFrame).toBeVisible({ timeout: 30_000 });
      for (let i = 0; i < 2; i += 1) {
        await page.getByRole('button', { name: /Show answer/i }).click();
        await page.locator('button.grade.good').click();
      }
      const results = page.locator('.custom-results-screen');
      await expect(results).toBeVisible({ timeout: 20_000 });
      await expect(results.locator('.result-card')).toHaveCount(2);
      await results.locator('footer.results-actions button').last().click();
      await expect(page).toHaveURL(new RegExp(`/decks/${capturedDeckId}$`), { timeout: 20_000 });
      timings.filteredStudy = (Date.now() - start) / 1000;
    });

    await test.step('5. Verify zero media/429/console errors and delete temporary E2E deck', async () => {
      expect(badResponses, `Unexpected 429/media errors: ${JSON.stringify(badResponses)}`).toHaveLength(0);
      const nonExternalErrors = consoleErrors.filter((e) => !/quizlet|glogster|bbc\.co\.uk|researchgate/i.test(e));
      expect(nonExternalErrors, `Unexpected console errors: ${JSON.stringify(nonExternalErrors)}`).toHaveLength(0);

      const start = Date.now();
      await page.goto(`/decks/${capturedDeckId}`);
      await page.getByRole('button', { name: /Settings/i }).click();
      await page.getByRole('button', { name: /Delete deck/i }).click();
      const confirm = page.getByRole('dialog').last();
      await confirm.getByRole('button', { name: /Delete/i }).click();
      await expect(page).toHaveURL(/\/decks$/, { timeout: 30_000 });
      deckCleanedUp = true;
      timings.cleanup = (Date.now() - start) / 1000;
    });

    console.log(
      `[WEB-RELEASE-PROD-E2E:${label}] apkg=${basename(apkgPath)} cards=${expectedCards} ` +
        `login=${timings.login?.toFixed(3)}s import=${timings.import?.toFixed(3)}s ` +
        `browse_viewer=${timings.browseAndViewer?.toFixed(3)}s study=${timings.studyReview?.toFixed(3)}s ` +
        `cleanup=${timings.cleanup?.toFixed(3)}s`,
    );
  } finally {
    if (capturedDeckId && !deckCleanedUp && process.env.E2E_KEEP_DECK !== '1') {
      const token = capturedAccessToken || (await readSupabaseAccessTokenFromPage(page).catch(() => ''));
      await deleteDeckFallbackViaBulkSync(token, capturedDeckId);
    }
  }
}

test('Pre-release 1/4 (Free — succeeds): small APKG within Free limit imports, browses, studies & cleans up', async ({ page, request }, testInfo) => {
  test.skip(
    process.env.E2E_RELEASE_PROD !== '1',
    'Pre-release production E2E test only; run `npm run test:e2e:release-prod` before a web release.',
  );

  const disposable = new DisposableAccount(request);
  try {
    await runSuccessfulApkgImportFlow({
      page,
      testInfo,
      label: 'free-within-limit',
      apkgPath: process.env.E2E_APKG_PATH || DEFAULT_FREE_OK_APKG_PATH,
      expectedCards: Number(process.env.E2E_EXPECTED_CARDS || DEFAULT_FREE_OK_EXPECTED_CARDS),
      searchQuery: process.env.E2E_SEARCH_QUERY || DEFAULT_FREE_OK_SEARCH_QUERY,
      uploadTimeoutMs: 120_000,
      importTimeoutMs: 240_000,
      signIn: async () => {
        await signUpDisposableFreeUser(page, disposable);
      },
    });
  } finally {
    await disposable.cleanup();
  }
});

test('Pre-release 2/4 (Free — blocked without paying): Captain Hook APKG over Free limit shows Mopiq Plus upgrade UI', async ({ page, request }, testInfo) => {
  test.skip(
    process.env.E2E_RELEASE_PROD !== '1',
    'Pre-release production E2E test only; run `npm run test:e2e:release-prod` before a web release.',
  );

  const apkgPath = process.env.E2E_OVER_LIMIT_APKG_PATH || DEFAULT_OVER_LIMIT_APKG_PATH;
  if (!existsSync(apkgPath)) {
    throw new Error(`Over-Free-limit release E2E APKG (Captain Hook) not found at ${apkgPath}`);
  }

  const disposable = new DisposableAccount(request);
  let capturedAccessToken = '';
  let capturedJobId = '';
  let capturedDeckId = '';
  let uploadSessionResp: { status: number; body: unknown } | null = null;
  let importStartResp: { status: number; body: unknown } | null = null;
  let gcsPutCount = 0;
  let tusPatchCount = 0;

  page.on('response', (res: Response) => {
    const url = res.url();
    const status = res.status();
    if (url.includes('getSupabaseTokensV1') && res.ok()) {
      void res.json().then((data) => {
        const session = data?.result || data?.data;
        if (session?.access_token) capturedAccessToken = session.access_token;
      }).catch(() => {});
    }
    if (url.includes('/functions/v1/create_import_upload_session_v1') && res.request().method() === 'POST') {
      void res.json().then((data) => {
        uploadSessionResp = { status, body: data };
      }).catch(() => {
        uploadSessionResp = { status, body: null };
      });
    }
    if (url.includes('storage.googleapis.com') && res.request().method() === 'PUT' && (res.ok() || status === 308)) {
      gcsPutCount += 1;
    }
    if (url.includes('/storage/v1/upload/resumable') && res.request().method() === 'PATCH' && res.ok()) {
      tusPatchCount += 1;
    }
    if (url.includes('/functions/v1/import_anki_package') && res.request().method() === 'POST') {
      void res.json().then((data) => {
        importStartResp = { status, body: data };
        if (data?.jobId) capturedJobId = String(data.jobId);
        if (data?.deckId) capturedDeckId = String(data.deckId);
      }).catch(() => {
        importStartResp = { status, body: null };
      });
    }
  });

  await page.addInitScript(() => {
    localStorage.setItem('mopiq-language', 'en');
    localStorage.setItem('mopiq-theme', 'light');
    localStorage.setItem('mopiq-analytics-consent', 'denied');
  });

  try {
    await test.step('1. Sign up as a disposable Free user', async () => {
      await signUpDisposableFreeUser(page, disposable);
      if (!capturedAccessToken) {
        capturedAccessToken = await readSupabaseAccessTokenFromPage(page);
      }
      expect(capturedAccessToken).not.toBe('');
    });

    await test.step(`2. Attempt to import ${basename(apkgPath)} -> blocked with Mopiq Plus limit UI`, async () => {
      await page.getByRole('button', { name: /Add a deck/i }).click();
      await page.locator('button.option.magic').click();
      await page.locator('button.magic-row').filter({ hasText: /^Anki$/i }).click();
      await expect(page.locator('.file-drop')).toBeVisible({ timeout: 15_000 });

      await selectApkgAndStartImport(page, apkgPath);

      const hero = page.locator('.anki-progress .hero-art');
      await expect
        .poll(
          async () => {
            const state = await hero.getAttribute('data-hero');
            if (state === 'done') {
              throw new Error(`Expected Free user over-limit import to be blocked, but it succeeded (deckId=${capturedDeckId})`);
            }
            if (state === 'error') {
              const title = (await page.locator('.anki-progress .ap-title').textContent())?.trim() || '';
              throw new Error(`Expected Design 1B Mopiq Plus limit UI (data-hero="plus"), got fatal error UI: ${title}`);
            }
            return state;
          },
          { timeout: 360_000, intervals: [500, 1000, 2000] },
        )
        .toBe('plus');

      await testInfo.attach('web-release-prod-free-blocked', { body: await page.screenshot(), contentType: 'image/png' });
    });

    await test.step('3. Verify Design 1B Mopiq Plus UI, server rejection, zero leaked deck, and upgrade CTA', async () => {
      const pillText = (await page.locator('.sheet-status-pill.tone-plus').textContent())?.trim() || '';
      expect(pillText).toMatch(/Mopiq Pro/i);
      await expect(page.locator('.anki-progress .ap-title')).toHaveText('This deck needs Mopiq Pro');
      await expect(page.locator('.anki-progress .bar-cap')).toHaveCount(2);
      await expect(page.locator('.anki-progress button.cta-plus')).toContainText(/Upgrade to Mopiq Pro/i);
      await expect(page.locator('.anki-progress button.cta-secondary')).toContainText(/Choose a smaller file/i);

      const rejectedAtUploadSession = Boolean(uploadSessionResp && uploadSessionResp.status >= 400);
      if (rejectedAtUploadSession) {
        const body = (uploadSessionResp?.body || {}) as { code?: string };
        expect(uploadSessionResp?.status).toBe(400);
        expect(body.code).toBe('anki_file_too_large_free');
        expect(importStartResp).toBeNull();
        expect(gcsPutCount + tusPatchCount).toBe(0);
      } else {
        expect(capturedJobId).not.toBe('');
        const jobRows = await supabaseRpc<Array<{ status?: string; error_code?: string }>>(
          capturedAccessToken,
          'get_magic_import_job',
          { p_job_id: capturedJobId },
        );
        const serverJob = (Array.isArray(jobRows) ? jobRows[0] : jobRows) ?? null;
        expect(serverJob?.status).toBe('failed');
        expect(serverJob?.error_code).toBe('anki_too_many_free');

        const deckRows = await supabaseRpc<Array<Record<string, unknown>>>(
          capturedAccessToken,
          'get_user_deck',
          { p_deck_id: capturedDeckId },
        );
        const remaining = Array.isArray(deckRows) ? deckRows.length : (deckRows ? 1 : 0);
        expect(remaining, 'Placeholder deck must be removed after Free rejection').toBe(0);
      }

      await page.locator('.anki-progress button.cta-plus').click();
      await expect(page).toHaveURL(/\/pricing/, { timeout: 20_000 });
    });
  } finally {
    if (capturedDeckId) {
      const token = capturedAccessToken || (await readSupabaseAccessTokenFromPage(page).catch(() => ''));
      await deleteDeckFallbackViaBulkSync(token, capturedDeckId);
    }
    await disposable.cleanup();
  }
});

async function signInDisposablePremiumUser(page: Page, user: DisposablePremiumSession): Promise<void> {
  await page.goto('/login');
  await page.locator('input[type="email"]').fill(user.email);
  await page.locator('input[type="password"]').fill(user.password);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/decks/, { timeout: 60_000 });
  await expect(page.getByRole('button', { name: /Add a deck/i })).toBeVisible({ timeout: 30_000 });
}

async function maybeCreateDisposablePremium(label: string): Promise<DisposablePremiumSession | null> {
  const hasExplicitCreds = Boolean(
    (process.env.E2E_ANKI_EMAIL && process.env.E2E_ANKI_PASSWORD)
      || process.env.E2E_STORAGE_STATE
      || process.env.E2E_MANUAL_LOGIN === '1',
  );
  if (hasExplicitCreds) return null;
  const proxySecret = loadOptionalEnvKey('E2E_GRANT_TEST_PREMIUM_SECRET');
  if (!proxySecret) return null;
  return createDisposablePremiumProdUser(proxySecret, label);
}

test('Pre-release 3/4 (Premium — succeeds over Free limit): Captain Hook APKG imports, browses, studies & cleans up', async ({ page }, testInfo) => {
  test.skip(
    process.env.E2E_RELEASE_PROD !== '1',
    'Pre-release production E2E test only; run `npm run test:e2e:release-prod` before a web release.',
  );

  const disposablePremium = await maybeCreateDisposablePremium('prem3');
  if (disposablePremium) {
    await page.addInitScript(({ fbUid, sbUid }) => {
      localStorage.setItem(`mopiq.studyTutorial.${fbUid}`, 'complete');
      localStorage.setItem(`mopiq.studyTutorial.${sbUid}`, 'complete');
    }, { fbUid: disposablePremium.firebaseUid, sbUid: disposablePremium.supabaseUid });
  }

  try {
    await runSuccessfulApkgImportFlow({
      page,
      testInfo,
      label: 'premium-over-free-limit',
      apkgPath: process.env.E2E_OVER_LIMIT_APKG_PATH || DEFAULT_OVER_LIMIT_APKG_PATH,
      expectedCards: Number(process.env.E2E_OVER_LIMIT_EXPECTED_CARDS || DEFAULT_OVER_LIMIT_EXPECTED_CARDS),
      searchQuery: process.env.E2E_OVER_LIMIT_SEARCH_QUERY || DEFAULT_OVER_LIMIT_SEARCH_QUERY,
      uploadTimeoutMs: 420_000,
      importTimeoutMs: 480_000,
      expectMultiChunk: true,
      signIn: () => (
        disposablePremium
          ? signInDisposablePremiumUser(page, disposablePremium)
          : signInPremiumUser(page)
      ),
    });
  } finally {
    await disposablePremium?.cleanup();
  }
});

function createSparseOver3GbFixture(): { dir: string; filePath: string; fileName: string; sizeBytes: number; expectedHash: string } {
  const sizeBytes = Math.round(4.2 * 1024 * 1024 * 1024); // 4.2 GB (sparse: ~192 KiB on disk)
  const chunkBytes = 65_536;
  const fileName = 'Comprehensive_Anatomy_Atlas_4_2GB.apkg';
  const dir = mkdtempSync(join(tmpdir(), 'mopiq-release-over-3gb-'));
  const filePath = join(dir, fileName);
  const head = Buffer.alloc(chunkBytes);
  const mid = Buffer.alloc(chunkBytes);
  const tail = Buffer.alloc(chunkBytes);
  for (let i = 0; i < chunkBytes; i += 1) {
    head[i] = (i * 31 + 7) & 0xff;
    mid[i] = (i * 17 + 43) & 0xff;
    tail[i] = (i * 13 + 97) & 0xff;
  }
  const midOffset = Math.floor((sizeBytes - chunkBytes) / 2);
  const tailOffset = sizeBytes - chunkBytes;
  const fd = openSync(filePath, 'w');
  try {
    writeSync(fd, head, 0, chunkBytes, 0);
    writeSync(fd, mid, 0, chunkBytes, midOffset);
    writeSync(fd, tail, 0, chunkBytes, tailOffset);
  } finally {
    closeSync(fd);
  }
  const hash = createHash('sha256');
  hash.update(`mopiq-apkg-fp-v1:${sizeBytes}:`);
  hash.update(head);
  hash.update(mid);
  hash.update(tail);
  return { dir, filePath, fileName, sizeBytes, expectedHash: hash.digest('hex') };
}

test('Pre-release 4/4 (Premium — blocked over 3 GB hard limit): 4.2 GB APKG shows hard-limit UI and logs content-hashed event', async ({ page }, testInfo) => {
  test.skip(
    process.env.E2E_RELEASE_PROD !== '1',
    'Pre-release production E2E test only; run `npm run test:e2e:release-prod` before a web release.',
  );

  const fixture = createSparseOver3GbFixture();
  const threeGb = 3 * 1024 * 1024 * 1024;
  let uploadSessionCount = 0;
  let importStartCount = 0;
  let gcsPutCount = 0;
  let tusPatchCount = 0;
  const limitEventPayloads: Array<Record<string, unknown>> = [];

  page.on('request', (req: Request) => {
    const url = req.url();
    if (req.method() !== 'POST' && req.method() !== 'PUT' && req.method() !== 'PATCH') return;
    if (url.includes('/functions/v1/create_import_upload_session_v1')) uploadSessionCount += 1;
    if (url.includes('/functions/v1/import_anki_package')) importStartCount += 1;
    if (url.includes('storage.googleapis.com') && req.method() === 'PUT') gcsPutCount += 1;
    if (url.includes('/storage/v1/upload/resumable') && req.method() === 'PATCH') tusPatchCount += 1;
    if (url.includes('/rest/v1/rpc/log_apkg_import_limit_event_v1') && req.method() === 'POST') {
      try {
        const parsed = req.postDataJSON() as Record<string, unknown>;
        if (parsed) limitEventPayloads.push(parsed);
      } catch {
        // ignore
      }
    }
  });

  const disposablePremium = await maybeCreateDisposablePremium('prem4');
  await page.addInitScript(({ fbUid, sbUid }) => {
    localStorage.setItem('mopiq-language', 'en');
    localStorage.setItem('mopiq-theme', 'light');
    localStorage.setItem('mopiq-analytics-consent', 'denied');
    if (fbUid) localStorage.setItem(`mopiq.studyTutorial.${fbUid}`, 'complete');
    if (sbUid) localStorage.setItem(`mopiq.studyTutorial.${sbUid}`, 'complete');
  }, { fbUid: disposablePremium?.firebaseUid || '', sbUid: disposablePremium?.supabaseUid || '' });

  try {
    await test.step('1. Sign in as Premium user and open Magic Import -> Anki', async () => {
      if (disposablePremium) {
        await signInDisposablePremiumUser(page, disposablePremium);
      } else {
        await signInPremiumUser(page);
      }
      await page.getByRole('button', { name: /Add a deck/i }).click();
      await page.locator('button.option.magic').click();
      await page.locator('button.magic-row').filter({ hasText: /^Anki$/i }).click();
      await expect(page.locator('.file-drop')).toBeVisible({ timeout: 15_000 });
      await expect(page.locator('.drop-hint')).toContainText('3 GB', { timeout: 15_000 });
    });

    await test.step('2. Select 4.2 GB sparse .apkg -> blocked upfront with hard-limit UI', async () => {
      await page.locator('.file-drop input[type="file"]').setInputFiles(fixture.filePath);
      const progress = page.locator('.anki-progress');
      await expect(progress).toBeVisible({ timeout: 20_000 });
      await expect(progress.locator('.hero-art')).toHaveAttribute('data-hero', 'error', { timeout: 20_000 });
      await expect(page.locator('.sheet-status-pill.tone-error')).toContainText('Limit exceeded');
      await expect(progress.locator('.ap-title')).toHaveText('Deck exceeds the 3 GB limit');
      await expect(progress.locator('.hl-metric')).toHaveText('4.2 GB');
      await expect(progress.locator('.hl-over-pill')).toHaveText('1.2 GB over limit');
      await expect(progress.locator('.hl-max-label')).toHaveText('Max · 3 GB');
      await expect(progress.locator('.hard-limit-card')).toContainText('Split into multiple decks:');
      await expect(progress.locator('.hard-limit-card')).toContainText('Trim heavy media:');

      const panelText = [
        (await progress.locator('.ap-title').textContent()) || '',
        (await progress.locator('.ap-subtitle').textContent()) || '',
        (await progress.locator('.hard-limit-card').textContent()) || '',
      ].join(' ');
      expect(panelText).not.toMatch(/\banki\b/i);
      await expect(progress.locator('button.cta-plus')).toHaveCount(0);

      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(1500);
      await testInfo.attach('web-release-prod-premium-over-3gb', { body: await page.screenshot(), contentType: 'image/png' });
    });

    await test.step('3. Verify zero upload traffic, content-hashed limit RPC, and Choose another file reset', async () => {
      expect(uploadSessionCount).toBe(0);
      expect(importStartCount).toBe(0);
      expect(gcsPutCount).toBe(0);
      expect(tusPatchCount).toBe(0);

      await expect.poll(() => limitEventPayloads.length, { timeout: 15_000 }).toBeGreaterThanOrEqual(1);
      const event = limitEventPayloads[0];
      expect(event.p_platform).toBe('web');
      expect(event.p_file_name).toBe(fixture.fileName);
      expect(event.p_file_size_bytes).toBe(fixture.sizeBytes);
      expect(event.p_content_hash).toBe(fixture.expectedHash);
      expect(event.p_hash_algorithm).toBe('sha256_sample_v1');
      expect(event.p_limit_kind).toBe('file_size');
      expect(event.p_card_count).toBeNull();
      expect(event.p_max_bytes).toBe(threeGb);
      expect(event.p_max_cards).toBe(25000);

      await page.locator('.anki-progress button.cta-btn').click();
      await expect(page.locator('.file-drop')).toBeVisible({ timeout: 10_000 });
      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(800);
    });
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true });
    await disposablePremium?.cleanup();
  }
});

interface DisposablePremiumSession {
  email: string;
  password: string;
  firebaseUid: string;
  firebaseIdToken: string;
  supabaseUid: string;
  supabaseToken: string;
  cleanup: () => Promise<void>;
}

function loadOptionalEnvKey(keyName: string): string {
  const fileVar = process.env[`${keyName}_FILE`]?.trim();
  if (fileVar) return readFileSync(fileVar, 'utf8').trim();
  const envVal = process.env[keyName]?.trim();
  if (envVal) return envVal;
  const envPath = process.env.MOPIQ_SUPPORT_ENV_PATH || DEFAULT_SUPPORT_ENV_PATH;
  if (existsSync(envPath)) {
    for (const raw of readFileSync(envPath, 'utf8').split('\n')) {
      const line = raw.trim();
      if (!line || line.startsWith('#') || !line.includes('=')) continue;
      const idx = line.indexOf('=');
      if (line.slice(0, idx).trim() === keyName) {
        return line.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
      }
    }
  }
  return '';
}

async function createDisposablePremiumProdUser(
  proxySecret: string,
  label = 'core027',
): Promise<DisposablePremiumSession> {
  const email = `mopiq-e2e-${label}-web-${Date.now()}-${randomUUID().slice(0, 8)}@example.com`;
  const password = `Pw!${randomUUID()}a9`;
  const name = `Release ${label} E2E`;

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

  await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: 'PUT',
    headers: sbHeaders,
    body: JSON.stringify({ data: { mopiq_onboarding_completed: true, name } }),
  });

  const nowIso = new Date().toISOString();
  await fetch(`${SUPABASE_URL}/functions/v1/profile-sync`, {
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

  const grantRes = await fetch(`${SUPABASE_URL}/functions/v1/e2e_grant_test_premium_v1`, {
    method: 'POST',
    headers: { ...sbHeaders, 'x-e2e-grant-secret': proxySecret },
    body: JSON.stringify({}),
  });
  if (!grantRes.ok) {
    throw new Error(`e2e_grant_test_premium_v1 failed (${grantRes.status}): ${await grantRes.text()}`);
  }

  // Wait for RevenueCat webhook to sync `has_paid_access = true` into Supabase.
  const deadline = Date.now() + 45_000;
  let paid = false;
  while (Date.now() < deadline) {
    const profRes = await fetch(`${SUPABASE_URL}/functions/v1/get_user_profile`, {
      method: 'GET',
      headers: sbHeaders,
    });
    if (profRes.ok) {
      const prof = (await profRes.json()) as { has_paid_access?: boolean };
      if (prof.has_paid_access === true) {
        paid = true;
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  if (!paid) {
    throw new Error('Timed out waiting for RevenueCat webhook to activate has_paid_access in Supabase');
  }

  const firebaseIdToken = fb.idToken;
  const supabaseToken = session.access_token;
  return {
    email,
    password,
    firebaseUid: fb.localId,
    firebaseIdToken,
    supabaseUid: session.supabase_uid,
    supabaseToken,
    cleanup: async () => {
      await fetch(`${SUPABASE_URL}/functions/v1/delete-account`, {
        method: 'POST',
        headers: sbHeaders,
        body: JSON.stringify({}),
      }).catch(() => {});
      await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${FIREBASE_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: firebaseIdToken }),
      }).catch(() => {});
    },
  };
}

async function core027WaitForCardsHeading(page: Page, expectedCount: number, label: string): Promise<void> {
  const expectedText = `All cards (${expectedCount})`;
  const expectedLocaleText = `All cards (${expectedCount.toLocaleString('en-US')})`;
  const heading = page.locator('.cards-head h2');
  await expect
    .poll(
      async () => ((await heading.textContent().catch(() => '')) || '').trim(),
      { timeout: 30_000, message: `CORE-027 (${label}): expected heading "${expectedText}"` },
    )
    .toMatch(new RegExp(`^(${expectedText.replace(/[()]/g, '\\$&')}|${expectedLocaleText.replace(/[()]/g, '\\$&')})$`));
  if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(500);
}

async function core027SearchAndVerifyCardRenders(page: Page, query: string, kind: string): Promise<void> {
  const searchBox = page.locator('main input[type="search"]').first();
  await expect(searchBox).toBeVisible({ timeout: 15_000 });
  const respPromise = page.waitForResponse(
    (res) => res.url().includes('/rest/v1/rpc/browse_deck_cards_v2') && res.status() === 200,
    { timeout: 25_000 },
  );
  await searchBox.fill(query);
  await respPromise;
  if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(400);

  const firstCard = page.locator('.card-row button.card-open').first();
  await expect(firstCard, `CORE-027: No card found for ${kind} query "${query}"`).toBeVisible({ timeout: 15_000 });
  await firstCard.click();

  const viewer = page.locator('.viewer-root');
  await expect(viewer).toBeVisible({ timeout: 15_000 });
  const viewerFrame = viewer.locator('iframe.viewer-frame');
  await expect(viewerFrame).toBeVisible({ timeout: 15_000 });

  await expect
    .poll(
      async () => {
        const handle = await viewerFrame.elementHandle();
        const frame = await handle?.contentFrame();
        if (!frame) return 0;
        return frame
          .evaluate(() => (document.body?.innerText?.trim().length || 0) + document.querySelectorAll('img').length)
          .catch(() => 0);
      },
      { timeout: 15_000 },
    )
    .toBeGreaterThan(0);

  const hintBtn = viewer.locator('button.hint');
  if (await hintBtn.isVisible().catch(() => false)) {
    await hintBtn.click();
    if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(700);
  }

  await expect
    .poll(
      async () => {
        const handle = await viewerFrame.elementHandle();
        const frame = await handle?.contentFrame();
        if (!frame) return false;
        return frame
          .evaluate(() => {
            const imgs = Array.from(document.querySelectorAll('img'));
            return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
          })
          .catch(() => false);
      },
      { timeout: 20_000, message: `CORE-027: Embedded image failed to load on ${kind} card` },
    )
    .toBe(true);

  if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(600);
  await viewer.locator('header button').first().click();
  await expect(viewer).toBeHidden({ timeout: 10_000 });

  const clearBtn = page.locator('button.search-clear').first();
  const clearResp = page.waitForResponse(
    (res) => res.url().includes('/rest/v1/rpc/browse_deck_cards_v2') && res.status() === 200,
    { timeout: 25_000 },
  );
  if (await clearBtn.isVisible().catch(() => false)) {
    await clearBtn.click();
  } else {
    await searchBox.fill('');
  }
  await clearResp;
}

async function core027FlagRowCard(page: Page, rowIndex: number, flagName: string): Promise<void> {
  const rowBtn = page.locator('.card-row button.card-open').nth(rowIndex);
  await expect(rowBtn).toBeVisible({ timeout: 15_000 });
  await rowBtn.click();

  const viewer = page.locator('.viewer-root');
  await expect(viewer).toBeVisible({ timeout: 15_000 });

  const flagBtn = viewer.locator('button.flag-btn');
  await expect(flagBtn).toBeVisible({ timeout: 10_000 });
  await flagBtn.click();

  const menu = page.locator('.menu-root .menu-panel');
  await expect(menu).toBeVisible({ timeout: 15_000 });
  const item = menu.getByRole('menuitemcheckbox', { name: new RegExp(flagName, 'i') });
  await expect(item).toBeVisible({ timeout: 15_000 });
  const saveFlagPromise = page.waitForResponse(
    (res) => res.url().includes('personal_study') && res.ok(),
    { timeout: 20_000 },
  ).catch(() => null);
  await item.click();
  await saveFlagPromise;
  await expect(item).toHaveAttribute('aria-checked', 'true', { timeout: 15_000 });
  if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(500);

  await page.locator('.menu-root .menu-backdrop').click({ force: true });
  await expect(menu).toBeHidden({ timeout: 10_000 });
  await viewer.locator('header button').first().click();
  await expect(viewer).toBeHidden({ timeout: 10_000 });
}

async function core027StudyFlaggedCardWithRating(
  page: Page,
  deckId: string,
  flagName: string,
  rating: 'good' | 'hard',
): Promise<void> {
  await page.getByRole('button', { name: /^Study$/i }).click();
  const modeDialog = page.getByRole('dialog');
  await expect(modeDialog).toBeVisible({ timeout: 15_000 });
  await modeDialog.locator('button.option-wrap', { hasText: /Custom study/i }).click();

  const setupDialog = page.locator('.custom-study-root');
  await expect(setupDialog).toBeVisible({ timeout: 15_000 });
  await setupDialog.locator('button.study-option', { hasText: /Flagged cards/i }).click();

  const flagRow = setupDialog.locator('label.filter-row', { hasText: new RegExp(flagName, 'i') });
  await expect(flagRow).toBeVisible({ timeout: 15_000 });
  const selectionResp = page.waitForResponse(
    (res) => res.url().includes('/rest/v1/rpc/custom_study_selection_v1') && res.status() === 200,
    { timeout: 20_000 },
  );
  await flagRow.locator('input[role="switch"]').check();
  await selectionResp;

  await expect(setupDialog.locator('.filter-count')).toContainText('1', { timeout: 15_000 });
  const startBtn = setupDialog.locator('button.filter-start');
  await expect(startBtn).toBeEnabled({ timeout: 15_000 });
  await startBtn.click();

  await expect(page).toHaveURL(new RegExp(`/decks/${deckId}/study\\?custom=`), { timeout: 25_000 });
  const tutorial = page.locator('.tutorial-root');
  const studyFrame = page.locator('iframe.card-frame');
  await expect
    .poll(
      async () => {
        if (await tutorial.isVisible().catch(() => false)) return 'tutorial';
        if (await studyFrame.isVisible().catch(() => false)) return 'study';
        return 'loading';
      },
      { timeout: 30_000 },
    )
    .not.toBe('loading');
  if (await tutorial.isVisible().catch(() => false)) {
    await tutorial.getByRole('button', { name: /Skip/i }).click();
    await expect(tutorial).toBeHidden({ timeout: 10_000 });
  }

  await expect(studyFrame).toBeVisible({ timeout: 25_000 });
  if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(500);
  await page.getByRole('button', { name: /Show answer/i }).click();
  if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(600);

  const syncResp = page.waitForResponse(
    (res) => res.url().includes('/functions/v1/bulk_sync') && res.ok(),
    { timeout: 30_000 },
  );
  await page.locator(`button.grade.${rating}`).click();
  await syncResp;

  const results = page.locator('.custom-results-screen');
  await expect(results).toBeVisible({ timeout: 20_000 });
  if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(600);
  await results.locator('footer.results-actions button').last().click();
  await expect(page).toHaveURL(new RegExp(`/decks/${deckId}$`), { timeout: 20_000 });
}

test('Pre-release 5/5 (@CORE-027): Captain Hook APKG import preserves content, searches "appear", and verifies all Browse filters', async ({ page }, testInfo) => {
  test.skip(
    process.env.E2E_RELEASE_PROD !== '1' && process.env.E2E_CORE027_PROD !== '1',
    'Pre-release CORE-027 production E2E test only; run `npm run test:e2e:release-prod` or set E2E_CORE027_PROD=1.',
  );

  const apkgPath = process.env.E2E_OVER_LIMIT_APKG_PATH || DEFAULT_OVER_LIMIT_APKG_PATH;
  if (!existsSync(apkgPath)) {
    throw new Error(`Captain Hook APKG not found at ${apkgPath}`);
  }

  const badResponses: Array<{ status: number; url: string }> = [];
  const consoleErrors: string[] = [];
  let capturedAccessToken = '';
  let capturedDeckId = '';
  let deckCleanedUp = false;
  let disposablePremium: DisposablePremiumSession | null = null;

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('response', (res: Response) => {
    const url = res.url();
    const status = res.status();
    if (url.includes('getSupabaseTokensV1') && res.ok()) {
      void res.json().then((data) => {
        const session = data?.result || data?.data;
        if (session?.access_token) capturedAccessToken = session.access_token;
      }).catch(() => {});
    }
    if (url.includes('/functions/v1/import_anki_package') && res.request().method() === 'POST') {
      void res.json().then((data) => {
        if (data?.deckId) capturedDeckId = String(data.deckId);
      }).catch(() => {});
    }
    if (status === 429 || (status >= 400 && url.includes('/storage/v1/object/sign/deck-media/'))) {
      badResponses.push({ status, url: url.slice(0, 180) });
    }
  });

  const hasExplicitCreds = Boolean(
    (process.env.E2E_ANKI_EMAIL && process.env.E2E_ANKI_PASSWORD)
      || process.env.E2E_STORAGE_STATE
      || process.env.E2E_MANUAL_LOGIN === '1',
  );
  if (!hasExplicitCreds) {
    const proxySecret = loadOptionalEnvKey('E2E_GRANT_TEST_PREMIUM_SECRET');
    if (proxySecret) {
      disposablePremium = await createDisposablePremiumProdUser(proxySecret);
    }
  }

  await page.addInitScript(({ fbUid, sbUid }) => {
    localStorage.setItem('mopiq-language', 'en');
    localStorage.setItem('mopiq-theme', 'light');
    localStorage.setItem('mopiq-analytics-consent', 'denied');
    if (fbUid) localStorage.setItem(`mopiq.studyTutorial.${fbUid}`, 'complete');
    if (sbUid) localStorage.setItem(`mopiq.studyTutorial.${sbUid}`, 'complete');
  }, { fbUid: disposablePremium?.firebaseUid || '', sbUid: disposablePremium?.supabaseUid || '' });

  try {
    await test.step('1. Sign in as Premium user and confirm Captain Hook is not in library', async () => {
      if (disposablePremium) {
        await page.goto('/login');
        await page.locator('input[type="email"]').fill(disposablePremium.email);
        await page.locator('input[type="password"]').fill(disposablePremium.password);
        await page.locator('button[type="submit"]').click();
        await expect(page).toHaveURL(/\/decks/, { timeout: 60_000 });
        await expect(page.getByRole('button', { name: /Add a deck/i })).toBeVisible({ timeout: 30_000 });
        capturedAccessToken = disposablePremium.supabaseToken;
      } else {
        await signInPremiumUser(page);
        if (!capturedAccessToken) capturedAccessToken = await readSupabaseAccessTokenFromPage(page);
      }
      expect(capturedAccessToken).not.toBe('');
      await expect(page.locator('main').getByText(/\.Captain Hook Deck v2/i)).toHaveCount(0);
    });

    await test.step('2. Import Captain Hook APKG and verify deck, subdecks, and 7,001 cards', async () => {
      await page.getByRole('button', { name: /Add a deck/i }).click();
      await page.locator('button.option.magic').click();
      await page.locator('button.magic-row').filter({ hasText: /^Anki$/i }).click();

      const importStartedPromise = page.waitForResponse(
        (res) => res.url().includes('/functions/v1/import_anki_package') && res.request().method() === 'POST',
        { timeout: 420_000 },
      );
      await selectApkgAndStartImport(page, apkgPath);

      const importRes = await importStartedPromise;
      expect([200, 202]).toContain(importRes.status());
      const importBody = (await importRes.json()) as { deckId?: string };
      capturedDeckId = String(importBody.deckId || capturedDeckId);
      expect(capturedDeckId).not.toBe('');

      const progress = page.locator('.anki-progress');
      const hero = progress.locator('.hero-art');
      await expect
        .poll(
          async () => {
            if (!(await progress.isVisible().catch(() => false))) {
              return new RegExp(`/decks/${capturedDeckId}`).test(page.url()) ? 'done' : 'pending';
            }
            const state = await hero.getAttribute('data-hero').catch(() => null);
            if (state === 'error' || state === 'plus') {
              throw new Error(`Unexpected Captain Hook import state="${state}"`);
            }
            return state || 'pending';
          },
          { timeout: 480_000, intervals: [500, 1000, 2000] },
        )
        .toBe('done');

      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(800);
      const openDeckBtn = progress.locator('button.cta-btn');
      if (await openDeckBtn.isVisible().catch(() => false)) {
        await openDeckBtn.click();
      }
      await expect(page).toHaveURL(new RegExp(`/decks/${capturedDeckId}`), { timeout: 60_000 });
      await expect(page.locator('main').getByText(/0 - Essential Equations/i).first()).toBeVisible({ timeout: 30_000 });
      await expect(page.locator('main').getByText(/3 - Mr\. Pankow P\/S/i).first()).toBeVisible({ timeout: 15_000 });
      await core027WaitForCardsHeading(page, DEFAULT_OVER_LIMIT_EXPECTED_CARDS, 'initial import total');
    });

    await test.step('3. Verify Basic, Cloze, and Image Occlusion cards render cleanly with embedded images', async () => {
      await core027SearchAndVerifyCardRenders(page, 'specific rotation', 'Basic');
      await core027SearchAndVerifyCardRenders(page, 'potential energy of a capacitor', 'Cloze');
      await core027SearchAndVerifyCardRenders(page, '49c25b05f2dc4678bf7aaf2606a29db7-ao-1', 'Image Occlusion');
    });

    await test.step('4. Search "appear" (45 cards), flag 2 cards, and study them as Good + Hard', async () => {
      const searchBox = page.locator('main input[type="search"]').first();
      const appearResp = page.waitForResponse(
        (res) => res.url().includes('/rest/v1/rpc/browse_deck_cards_v2') && res.status() === 200,
        { timeout: 25_000 },
      );
      await searchBox.fill('appear');
      await appearResp;
      await core027WaitForCardsHeading(page, 45, 'search appear');

      await core027FlagRowCard(page, 0, 'Important');
      await core027FlagRowCard(page, 1, 'Review later');

      await core027StudyFlaggedCardWithRating(page, capturedDeckId, 'Important', 'good');
      await core027StudyFlaggedCardWithRating(page, capturedDeckId, 'Review later', 'hard');
    });

    await test.step('5. Apply every Browse filter individually and in combination with "appear", then restore all 7,001 cards', async () => {
      const searchBox = page.locator('main input[type="search"]').first();
      const appearResp = page.waitForResponse(
        (res) => res.url().includes('/rest/v1/rpc/browse_deck_cards_v2') && res.status() === 200,
        { timeout: 25_000 },
      );
      await searchBox.fill('appear');
      await appearResp;
      await core027WaitForCardsHeading(page, 45, 'search appear after study');

      const openFilters = async () => {
        await page.locator('button.browse-filters').click();
        const dialog = page.locator('.browse-filter-dialog');
        await expect(dialog).toBeVisible({ timeout: 15_000 });
        return dialog;
      };
      const closeFilters = async (dialog: ReturnType<Page['locator']>) => {
        await dialog.locator('button.filter-nav-action').click();
        await expect(dialog).toBeHidden({ timeout: 10_000 });
      };
      const withBrowseWait = async (action: () => Promise<void>) => {
        const resp = page.waitForResponse(
          (res) => res.url().includes('/rest/v1/rpc/browse_deck_cards_v2') && res.status() === 200,
          { timeout: 25_000 },
        );
        await action();
        await resp;
      };

      // Card Status: Studied (2) & New (43)
      let dialog = await openFilters();
      await withBrowseWait(() => dialog.locator('label.filter-segment', { hasText: /^Studied$/i }).click());
      await closeFilters(dialog);
      await core027WaitForCardsHeading(page, 2, 'appear + Studied');

      dialog = await openFilters();
      await withBrowseWait(() => dialog.locator('label.filter-segment', { hasText: /^New$/i }).click());
      await closeFilters(dialog);
      await core027WaitForCardsHeading(page, 43, 'appear + New');

      // Last Answer: Good (1) & Hard (1)
      dialog = await openFilters();
      await withBrowseWait(() => dialog.locator('label.filter-segment', { hasText: /^All$/i }).click());
      await withBrowseWait(() => dialog.locator('label.filter-row', { hasText: /^Good$/i }).locator('input[role="switch"]').check());
      await closeFilters(dialog);
      await core027WaitForCardsHeading(page, 1, 'appear + Good');

      dialog = await openFilters();
      await withBrowseWait(() => dialog.locator('label.filter-row', { hasText: /^Good$/i }).locator('input[role="switch"]').uncheck());
      await withBrowseWait(() => dialog.locator('label.filter-row', { hasText: /^Hard$/i }).locator('input[role="switch"]').check());
      await closeFilters(dialog);
      await core027WaitForCardsHeading(page, 1, 'appear + Hard');

      // Flags: Flagged cards only (2) & specific flag Important (1)
      dialog = await openFilters();
      await withBrowseWait(() => dialog.locator('label.filter-row', { hasText: /^Hard$/i }).locator('input[role="switch"]').uncheck());
      await withBrowseWait(() => dialog.locator('label.filter-row', { hasText: /Flagged cards only/i }).locator('input[role="switch"]').check());
      await closeFilters(dialog);
      await core027WaitForCardsHeading(page, 2, 'appear + Flagged only');

      dialog = await openFilters();
      await withBrowseWait(() => dialog.locator('label.filter-row', { hasText: /Flagged cards only/i }).locator('input[role="switch"]').uncheck());
      await withBrowseWait(() => dialog.locator('label.filter-row', { hasText: /^Important$/i }).locator('input[role="switch"]').check());
      await closeFilters(dialog);
      await core027WaitForCardsHeading(page, 1, 'appear + Important');

      // Combined: appear + Studied + Good + Important -> 1 card
      dialog = await openFilters();
      await withBrowseWait(() => dialog.locator('label.filter-segment', { hasText: /^Studied$/i }).click());
      await withBrowseWait(() => dialog.locator('label.filter-row', { hasText: /^Good$/i }).locator('input[role="switch"]').check());
      await closeFilters(dialog);
      await core027WaitForCardsHeading(page, 1, 'appear + Studied + Good + Important');
      await testInfo.attach('web-core027-combined-filters', { body: await page.screenshot(), contentType: 'image/png' });

      // Clear filters (keeping "appear") -> 45 cards
      dialog = await openFilters();
      await withBrowseWait(() => dialog.locator('button.filter-reset').click());
      await expect(dialog).toBeHidden({ timeout: 10_000 });
      await core027WaitForCardsHeading(page, 45, 'appear after Clear filters');

      // Contains Image (31) + Subdeck "3 - Mr. Pankow P/S" combined (16) + Subdeck only (18)
      dialog = await openFilters();
      await withBrowseWait(() => dialog.locator('label.filter-row', { hasText: /Contains Image/i }).locator('input[role="switch"]').check());
      await closeFilters(dialog);
      await core027WaitForCardsHeading(page, 31, 'appear + Contains Image');

      dialog = await openFilters();
      await dialog.locator('button.folder-trigger').click();
      const folderDialog = page.locator('.folder-picker-dialog');
      await expect(folderDialog).toBeVisible({ timeout: 15_000 });
      await folderDialog.locator('button.folder-choice-button', { hasText: /3 - Mr\. Pankow P\/S/i }).first().click();
      await withBrowseWait(() => folderDialog.locator('button.filter-start').click());
      await expect(folderDialog).toBeHidden({ timeout: 10_000 });
      await closeFilters(dialog);
      await core027WaitForCardsHeading(page, 16, 'appear + 3 - Mr. Pankow P/S + Contains Image');

      dialog = await openFilters();
      await withBrowseWait(() => dialog.locator('label.filter-row', { hasText: /Contains Image/i }).locator('input[role="switch"]').uncheck());
      await closeFilters(dialog);
      await core027WaitForCardsHeading(page, 18, 'appear + 3 - Mr. Pankow P/S');

      // Clear subdeck, clear filters, clear search box -> full 7,001 cards restored
      dialog = await openFilters();
      await dialog.locator('button.folder-trigger').click();
      await expect(folderDialog).toBeVisible({ timeout: 15_000 });
      await folderDialog.locator('header button', { hasText: /^Clear$/i }).click();
      await withBrowseWait(() => folderDialog.locator('button.filter-start').click());
      await expect(folderDialog).toBeHidden({ timeout: 10_000 });
      await withBrowseWait(() => dialog.locator('button.filter-reset').click());
      await expect(dialog).toBeHidden({ timeout: 10_000 });

      const clearBtn = page.locator('button.search-clear').first();
      await withBrowseWait(async () => {
        if (await clearBtn.isVisible().catch(() => false)) {
          await clearBtn.click();
        } else {
          await searchBox.fill('');
        }
      });
      await core027WaitForCardsHeading(page, DEFAULT_OVER_LIMIT_EXPECTED_CARDS, 'restored full deck');
    });

    await test.step('6. Verify zero media/429/console errors and delete temporary deck', async () => {
      expect(badResponses, `Unexpected 429/media errors: ${JSON.stringify(badResponses)}`).toHaveLength(0);
      const nonExternalErrors = consoleErrors.filter((e) => !/quizlet|glogster|bbc\.co\.uk|researchgate/i.test(e));
      expect(nonExternalErrors, `Unexpected console errors: ${JSON.stringify(nonExternalErrors)}`).toHaveLength(0);

      await page.getByRole('button', { name: /Settings/i }).click();
      await page.getByRole('button', { name: /Delete deck/i }).click();
      const confirm = page.getByRole('dialog').last();
      await confirm.getByRole('button', { name: /Delete/i }).click();
      await expect(page).toHaveURL(/\/decks$/, { timeout: 30_000 });
      deckCleanedUp = true;
    });
  } finally {
    if (capturedDeckId && !deckCleanedUp && process.env.E2E_KEEP_DECK !== '1') {
      const token = capturedAccessToken || (await readSupabaseAccessTokenFromPage(page).catch(() => ''));
      await deleteDeckFallbackViaBulkSync(token, capturedDeckId);
    }
    if (disposablePremium) {
      await disposablePremium.cleanup();
    }
  }
});
