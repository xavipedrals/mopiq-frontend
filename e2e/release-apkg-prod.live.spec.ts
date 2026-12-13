import { createHash } from 'node:crypto';
import { closeSync, existsSync, mkdtempSync, openSync, readFileSync, rmSync, writeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { test, expect, type Page, type Request, type Response, type TestInfo } from '@playwright/test';
import { DisposableAccount } from './support/disposable-account';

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

      await page.locator('.file-drop input[type="file"]').setInputFiles(apkgPath);
      await expect(page.locator('.anki-progress')).toBeVisible({ timeout: 30_000 });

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

      const hero = page.locator('.anki-progress .hero-art');
      await expect
        .poll(
          async () => {
            const state = await hero.getAttribute('data-hero').catch(() => null);
            if (state === 'error' || state === 'plus') {
              const title = (await page.locator('.anki-progress .ap-title').textContent().catch(() => ''))?.trim() || '';
              throw new Error(`Expected successful APKG import, got data-hero="${state}": ${title}`);
            }
            if (new RegExp(`/decks/${capturedDeckId}`).test(page.url())) return 'done';
            return state || 'pending';
          },
          { timeout: importTimeoutMs, intervals: [500, 1000, 2000] },
        )
        .toBe('done');

      const openDeckBtn = page.locator('.anki-progress button.cta-btn');
      if (await openDeckBtn.isVisible().catch(() => false)) {
        await openDeckBtn.click();
      }
      await expect(page).toHaveURL(new RegExp(`/decks/${capturedDeckId}`), { timeout: 60_000 });
      await expect(page.getByText(new RegExp(`${expectedCards}`)).first()).toBeVisible({ timeout: 30_000 });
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
      const searchBox = page.getByRole('searchbox', { name: /Search cards/i });
      await searchBox.fill(searchQuery);
      await browseRespPromise;

      const firstCardBtn = page.locator('.card-row button.card-open').first();
      await expect(firstCardBtn).toBeVisible({ timeout: 15_000 });
      await firstCardBtn.click();

      const viewer = page.locator('.viewer-root');
      await expect(viewer).toBeVisible({ timeout: 15_000 });
      const frameHandle = await viewer.locator('iframe.viewer-frame').elementHandle();
      const frame = await frameHandle?.contentFrame();
      expect(frame, 'CardViewer iframe must exist').not.toBeNull();
      const frontText = await frame!.evaluate(() => document.body.innerText || '');
      expect(frontText).not.toMatch(/\{\{c\d+::/i);
      await viewer.locator('button.hint').click();
      await page.waitForTimeout(400);
      await viewer.locator('header button').first().click();
      timings.browseAndViewer = (Date.now() - start) / 1000;
    });

    await test.step('4. Study 1 card and submit rating to production backend', async () => {
      const start = Date.now();
      await page.goto(`/decks/${capturedDeckId}/study`);
      const studyFrame = page.locator('iframe.card-frame');
      await expect(studyFrame).toBeVisible({ timeout: 30_000 });
      await expect
        .poll(async () => (await studyFrame.getAttribute('srcdoc')) || '', { timeout: 20_000 })
        .not.toContain('{{c1::');

      await page.getByRole('button', { name: /Show answer/i }).click();
      const reviewRespPromise = page.waitForResponse(
        (res) => res.url().includes('/functions/v1/bulk_sync') && res.ok(),
        { timeout: 30_000 },
      );
      await page.locator('button.grade.good').click();
      await reviewRespPromise;
      await testInfo.attach(`web-release-prod-${label}-study`, { body: await page.screenshot(), contentType: 'image/png' });
      timings.studyReview = (Date.now() - start) / 1000;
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

      await page.locator('.file-drop input[type="file"]').setInputFiles(apkgPath);
      await expect(page.locator('.anki-progress')).toBeVisible({ timeout: 30_000 });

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
      expect(pillText).toMatch(/Mopiq Plus/i);
      await expect(page.locator('.anki-progress .ap-title')).toHaveText('This deck needs Mopiq Plus');
      await expect(page.locator('.anki-progress .bar-cap')).toHaveCount(2);
      await expect(page.locator('.anki-progress button.cta-plus')).toContainText(/Upgrade to Mopiq Plus/i);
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

test('Pre-release 3/4 (Premium — succeeds over Free limit): Captain Hook APKG imports, browses, studies & cleans up', async ({ page }, testInfo) => {
  test.skip(
    process.env.E2E_RELEASE_PROD !== '1',
    'Pre-release production E2E test only; run `npm run test:e2e:release-prod` before a web release.',
  );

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
    signIn: () => signInPremiumUser(page),
  });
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

  await page.addInitScript(() => {
    localStorage.setItem('mopiq-language', 'en');
    localStorage.setItem('mopiq-theme', 'light');
    localStorage.setItem('mopiq-analytics-consent', 'denied');
  });

  try {
    await test.step('1. Sign in as Premium user and open Magic Import -> Anki', async () => {
      await signInPremiumUser(page);
      await page.getByRole('button', { name: /Add a deck/i }).click();
      await page.locator('button.option.magic').click();
      await page.locator('button.magic-row').filter({ hasText: /^Anki$/i }).click();
      await expect(page.locator('.file-drop')).toBeVisible({ timeout: 15_000 });
      await expect(page.locator('.drop-hint')).toContainText('3 GB', { timeout: 15_000 });
    });

    await test.step('2. Select 4.2 GB sparse .apkg -> blocked upfront with hard-limit UI', async () => {
      await page.locator('.file-drop input[type="file"]').setInputFiles(fixture.filePath);
      await expect(page.locator('.anki-progress .hero-art')).toHaveAttribute('data-hero', 'too-large', { timeout: 20_000 });
      await expect(page.locator('.sheet-status-pill.tone-danger')).toContainText('Limit exceeded');
      await expect(page.locator('.anki-progress .ap-title')).toHaveText('Deck exceeds the 3 GB limit');
      await expect(page.locator('.anki-progress .limit-metric')).toHaveText('4.2 GB');
      await expect(page.locator('.anki-progress .limit-over-badge')).toHaveText('1.2 GB over limit');
      await expect(page.locator('.anki-progress')).toContainText('Max · 3 GB');
      await expect(page.locator('.anki-progress')).toContainText('Split into multiple decks:');
      await expect(page.locator('.anki-progress')).toContainText('Trim heavy media:');

      const panelText = (await page.locator('.anki-progress').textContent()) || '';
      expect(panelText).not.toMatch(/\banki\b/i);
      await expect(page.locator('.anki-progress button.cta-plus')).toHaveCount(0);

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
      expect(event.p_max_cards).toBeNull();

      await page.locator('.anki-progress button.cta').click();
      await expect(page.locator('.file-drop')).toBeVisible({ timeout: 10_000 });
    });
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true });
  }
});
