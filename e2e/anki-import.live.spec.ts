import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { test, expect, type Page, type Response, type TestInfo } from '@playwright/test';
import { DisposableAccount } from './support/disposable-account';

const execFileAsync = promisify(execFile);

const DEFAULT_APKG_PATH = '/Users/xavierpedralscamprubi/Downloads/Captain Hook Anki Deck.apkg';
const GCP_PROJECT = process.env.E2E_GCP_PROJECT || 'anki-e894e';
const CLOUD_RUN_SERVICE = process.env.E2E_CLOUD_RUN_SERVICE || 'mopiq-anki-import-v1';

// Expected invariants for Captain Hook Anki Deck.apkg (verified directly from SQLite/media map)
const EXPECTED_CARD_COUNT = 7001;
const EXPECTED_IO_ENHANCED_COUNT = 22;
const EXPECTED_CLOZE_COUNT = 2608;
// The 2 filenames that do not exist inside Captain Hook Anki Deck.apkg itself
const KNOWN_MISSING_IN_SOURCE_APKG = new Set([
  'TtZOKnQdlyhIqL_BgzmCR-oI_C3uyQMnqVa8MTYODu3QpUSzEaHgjoDLNrHVN6ltHjzrEPdHxmUlJUjAt8swrSx5i9IBONebzd6FiQ5G-3CmJwsEs5g.jpg',
  'rzR29TDnxRPVpaFJI6MzWWh1eO6fGNFU6InfDjRqOkcy0G7B7Qm2zB3HRLYFlDv_HMQtn3yKj3KZpX6Dws8LYvirKwxfGCkYWGB3j_8H70Q-oWJfJ3E.jpg',
]);

// Read the same public client config as the app (no admin secrets).
const supabaseSource = readFileSync(new URL('../src/supabaseInit.js', import.meta.url), 'utf8');
function requiredMatch(source: string, pattern: RegExp): string {
  const value = source.match(pattern)?.[1];
  if (!value) throw new Error('Could not read public Supabase config from src/supabaseInit.js');
  return value;
}
const SUPABASE_URL = requiredMatch(supabaseSource, /supabaseUrl\s*=\s*(?:[^'"\n]*\?\?\s*)?["']([^"']+)/).replace(/\/$/, '');
const SUPABASE_ANON_KEY = requiredMatch(supabaseSource, /supabaseAnonKey\s*=\s*(?:[^'"\n]*\?\?\s*)?["']([^"']+)/);

type StudyBundleRow = {
  id: string;
  question?: string;
  answer?: string;
  note_fields?: string[];
  note_model_id?: string;
  template_index?: number;
  subdeck_id?: number;
  position?: number;
  has_image?: boolean;
  has_audio?: boolean;
};

type CloudRunLogEntry = {
  timestamp?: string;
  severity?: string;
  jsonPayload?: {
    msg?: string;
    jobId?: string;
    deckId?: string;
    cards?: number;
    mediaFiles?: number;
    warnings?: number;
    errorCode?: string;
    errorMessage?: string;
    originalName?: string;
  };
};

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

async function supabaseEdge<T>(token: string, fn: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/${fn}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Edge ${fn} failed (${res.status}): ${text.slice(0, 400)}`);
  }
  return (text ? JSON.parse(text) : null) as T;
}

async function fetchAllBundleCards(token: string, deckId: string): Promise<StudyBundleRow[]> {
  const all: StudyBundleRow[] = [];
  let cursorPos: number | null = null;
  let cursorId: string | null = null;
  for (;;) {
    const params: Record<string, unknown> = { p_deck_id: deckId, p_limit: 1000 };
    if (cursorPos !== null && cursorId) {
      params.p_cursor_position = cursorPos;
      params.p_cursor_id = cursorId;
    }
    const page = await supabaseRpc<StudyBundleRow[]>(token, 'get_deck_study_bundle', params);
    if (!Array.isArray(page) || page.length === 0) break;
    all.push(...page);
    if (page.length < 1000) break;
    const last = page[page.length - 1];
    cursorPos = Number(last.position) || 0;
    cursorId = last.id;
  }
  return all;
}

async function fetchFullMediaMap(token: string, deckId: string): Promise<Record<string, string>> {
  const map: Record<string, string> = {};
  let cursor: string | null = null;
  for (;;) {
    const body: Record<string, unknown> = { deckVersionId: deckId, limit: 200 };
    if (cursor) body.cursor = cursor;
    const res = await supabaseEdge<{ files?: Array<{ fileName?: string; url?: string }>; nextCursor?: string | null }>(
      token,
      'get_deck_media_urls',
      body,
    );
    for (const file of res.files || []) {
      if (file?.fileName && file?.url) map[file.fileName] = file.url;
    }
    if (!res.nextCursor) break;
    cursor = res.nextCursor;
  }
  return map;
}

async function readSupabaseAccessTokenFromPage(page: Page): Promise<string> {
  const token = await page.evaluate(() => {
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
  return token;
}

async function queryCloudRunLogs(filter: string): Promise<CloudRunLogEntry[]> {
  const { stdout } = await execFileAsync(
    'gcloud',
    [
      'logging',
      'read',
      filter,
      `--project=${GCP_PROJECT}`,
      '--limit=30',
      '--format=json',
    ],
    { timeout: 30_000, maxBuffer: 10 * 1024 * 1024 },
  );
  const trimmed = stdout.trim();
  if (!trimmed) return [];
  return JSON.parse(trimmed) as CloudRunLogEntry[];
}

function extractImgSrcs(html: string): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/<img\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
    const src = (m[1] ?? m[2] ?? '').trim();
    if (src) out.push(src);
  }
  return out;
}

async function inspectViewerIframe(page: Page, options: {
  expectNoRawCloze?: boolean;
  expectImagesLoaded?: boolean;
  expectIoEnhanced?: boolean;
} = {}) {
  const dlg = page.locator('.viewer-root');
  await expect(dlg).toBeVisible({ timeout: 20_000 });
  const frameEl = dlg.locator('iframe.viewer-frame');
  await expect(frameEl).toBeVisible();

  // Wait until any .mopiq-media-loading placeholders settle and all Supabase images finish loading
  await expect
    .poll(
      async () => {
        const handle = await frameEl.elementHandle();
        const frame = await handle?.contentFrame();
        if (!frame) return { ready: false, reason: 'no-frame' };
        return frame.evaluate(() => {
          const loading = document.querySelectorAll('.mopiq-media-loading').length;
          const imgs = [...document.querySelectorAll('img')];
          const pending = imgs.filter((img) => !img.complete).length;
          return { ready: loading === 0 && pending === 0, loading, pending, imgCount: imgs.length };
        });
      },
      { timeout: 30_000, intervals: [250, 500, 1000] },
    )
    .toMatchObject({ ready: true });

  const handle = await frameEl.elementHandle();
  const frame = await handle?.contentFrame();
  if (!frame) throw new Error('CardViewer iframe contentFrame is null');

  const snapshot = await frame.evaluate(() => {
    const bodyText = document.body.innerText || '';
    const html = document.body.innerHTML || '';
    const imgs = [...document.querySelectorAll('img')].map((img) => ({
      src: img.getAttribute('src') || '',
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
      rect: img.getBoundingClientRect().toJSON(),
      bg: getComputedStyle(img).backgroundColor,
    }));
    const ioFrame = document.querySelector('.io-enhanced-frame');
    const ioBase = document.querySelector('.io-enhanced-base img');
    const ioMask = document.querySelector('.io-enhanced-mask img');
    const clozes = [...document.querySelectorAll('.cloze')].map((el) => el.textContent || '');
    return {
      bodyText,
      html,
      imgs,
      clozes,
      hasIoFrame: Boolean(ioFrame),
      ioBaseRect: ioBase ? ioBase.getBoundingClientRect().toJSON() : null,
      ioMaskRect: ioMask ? ioMask.getBoundingClientRect().toJSON() : null,
      ioMaskBg: ioMask ? getComputedStyle(ioMask).backgroundColor : null,
    };
  });

  if (options.expectNoRawCloze !== false) {
    expect(snapshot.bodyText, 'Rendered card must not leak raw {{cN::...}} syntax').not.toMatch(/\{\{c\d+::/i);
    expect(snapshot.bodyText, 'Rendered card must not leak literal &nbsp;').not.toContain('&nbsp;');
  }

  if (options.expectImagesLoaded) {
    expect(snapshot.imgs.length, 'Expected at least one image in rendered card').toBeGreaterThan(0);
    for (const img of snapshot.imgs) {
      if (/^https?:\/\/(?!.*supabase\.co)/i.test(img.src)) continue; // skip external dead URLs
      expect(img.src, `Image src must be rewritten to a signed Supabase URL, got: ${img.src}`).toMatch(
        /^https:\/\/[^/]+\.supabase\.co\/storage\/v1\/object\/sign\/deck-media\//,
      );
      expect(img.naturalWidth, `Image failed to load (naturalWidth=0): ${img.src.slice(0, 120)}`).toBeGreaterThan(0);
    }
  }

  if (options.expectIoEnhanced) {
    expect(snapshot.hasIoFrame, 'IO Enhanced card must render .io-enhanced-frame').toBe(true);
    expect(snapshot.ioBaseRect, 'IO Enhanced card must render base image').not.toBeNull();
    expect(snapshot.ioMaskRect, 'IO Enhanced card must render overlay mask image').not.toBeNull();
    // Verify the SVG mask overlays the base image (same top/left within 4px), not stacked vertically below it!
    expect(Math.abs(snapshot.ioBaseRect.top - snapshot.ioMaskRect.top)).toBeLessThanOrEqual(4);
    expect(Math.abs(snapshot.ioBaseRect.left - snapshot.ioMaskRect.left)).toBeLessThanOrEqual(4);
    expect(snapshot.ioMaskBg, 'IO Enhanced SVG mask must stay transparent').toBe('rgba(0, 0, 0, 0)');
  }

  return snapshot;
}

async function searchAndOpenFirstCard(page: Page, query: string) {
  const searchBox = page.getByRole('searchbox', { name: /Search cards/i });
  await searchBox.fill(query);
  // Wait for debounced browse_deck_cards_v2 response
  await page.waitForTimeout(700);
  const firstCardBtn = page.locator('.card-row button.card-open').first();
  await expect(firstCardBtn).toBeVisible({ timeout: 20_000 });
  await firstCardBtn.click();
}

async function captureEvidence(page: Page, testInfo: TestInfo, name: string): Promise<void> {
  const buf = await page.screenshot({ fullPage: false });
  await testInfo.attach(name, { body: buf, contentType: 'image/png' });
  const evidenceDir = (process.env.E2E_EVIDENCE_DIR || '').trim();
  if (evidenceDir) {
    mkdirSync(evidenceDir, { recursive: true });
    writeFileSync(join(evidenceDir, `${name}.png`), buf);
  }
}

async function completeWebOnboarding(page: Page): Promise<void> {
  await expect(page).toHaveURL(/\/onboarding/, { timeout: 60_000 });
  await page.getByRole('button', { name: /Let’s go|Let's go/i }).click();
  // Shortest onboarding branch: Learn a language -> Spanish -> first proficiency -> first reason -> tail
  await page.locator('.ob-row').filter({ hasText: /language/i }).first().click();
  await page.locator('.ob-lang-row').filter({ hasText: /Spanish/i }).first().click();
  await page.locator('.ob-row').first().click();
  await page.locator('.ob-row').first().click();
  await page.getByRole('button', { name: /^Continue$/i }).click();
  // resultsOverview -> goodCompany
  await page.getByRole('button', { name: /^Continue$/i }).click();
  await page.getByRole('button', { name: /^Continue$/i }).click();
  // howMuchTimePerDay
  await page.locator('.ob-row').first().click();
  // thanksForSharing (2 taps)
  await page.getByRole('button', { name: /^Continue$/i }).click();
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: /^Continue$/i }).click();
  // rateApp -> personalizedLoading -> /decks
  await page.getByRole('button', { name: /^Continue$/i }).click();
  await expect(page).toHaveURL(/\/decks/, { timeout: 60_000 });
}

test('Free user: Captain Hook .apkg is stopped by server limit and displays Mopiq Plus upgrade UI', async ({ page, request }, testInfo) => {
  test.skip(
    process.env.E2E_ANKI_LIVE !== '1',
    'Set E2E_ANKI_LIVE=1 to run the live Captain Hook .apkg Free-user E2E test.',
  );

  const apkgPath = process.env.E2E_APKG_PATH || DEFAULT_APKG_PATH;
  if (!existsSync(apkgPath)) {
    throw new Error(`APKG file not found at ${apkgPath}`);
  }

  const freeEmail = (process.env.E2E_ANKI_FREE_EMAIL || '').trim();
  const freePassword = (process.env.E2E_ANKI_FREE_PASSWORD || '').trim();
  const disposable = !freeEmail ? new DisposableAccount(request) : null;
  if (disposable) {
    page.on('response', disposable.observe);
  }

  let capturedAccessToken = '';
  let capturedJobId = '';
  let capturedDeckId = '';
  let capturedStoragePath = '';
  let uploadSessionResp: { status: number; body: unknown } | null = null;
  let importStartResp: { status: number; body: unknown } | null = null;
  let gcsPutCount = 0;
  let tusPatchCount = 0;
  const jobPollHistory: Array<Record<string, unknown>> = [];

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
        if (data?.storagePath) capturedStoragePath = String(data.storagePath);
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
    if (url.includes('/rest/v1/rpc/get_magic_import_job') && res.request().method() === 'POST' && res.ok()) {
      void res.json().then((data) => {
        const row = Array.isArray(data) ? data[0] : data;
        if (row && typeof row === 'object') {
          jobPollHistory.push({
            status: row.status,
            progress: row.progress,
            error_code: row.error_code,
            error_message: row.error_message,
            inserted_cards: row.inserted_cards,
          });
        }
      }).catch(() => {});
    }
  });

  await page.addInitScript(() => {
    localStorage.setItem('mopiq-language', 'en');
    localStorage.setItem('mopiq-theme', 'light');
    localStorage.setItem('mopiq-analytics-consent', 'denied');
  });

  try {
    await test.step('1. Sign in or sign up as a Free user', async () => {
      if (disposable) {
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
      } else {
        await page.goto('/decks');
        const loginDialog = page.getByRole('dialog', { name: /Log in/i });
        if (!(await loginDialog.isVisible().catch(() => false))) {
          await page.getByRole('button', { name: /Sign in/i }).first().click();
        }
        await expect(loginDialog).toBeVisible({ timeout: 15_000 });
        await loginDialog.getByLabel(/Email/i).fill(freeEmail);
        await loginDialog.getByLabel(/Password/i).fill(freePassword);
        await loginDialog.getByRole('button', { name: /Log in|Sign in/i }).click();
        await expect(page).toHaveURL(/\/decks/, { timeout: 60_000 });
      }
      if (!capturedAccessToken) {
        capturedAccessToken = await readSupabaseAccessTokenFromPage(page);
      }
      expect(capturedAccessToken, 'Must have authenticated Supabase token for Free user').not.toBe('');
    });

    await test.step('2. Pick Captain Hook .apkg (271 MB) and submit import as Free user', async () => {
      await page.getByRole('button', { name: /Add a deck/i }).click();
      await page.locator('button.option.magic').click();
      await page.locator('button.magic-row').filter({ hasText: /^Anki$/i }).click();

      const dropHint = page.locator('.drop-hint');
      await expect(dropHint).toContainText(/500 MB|80 MB/i, { timeout: 10_000 });
      const pickDropHintText = (await dropHint.textContent())?.trim() || '';
      await captureEvidence(page, testInfo, 'web-free-01-pick');

      // 271 MB is under the client's 500 MB Free archive-size cap, so client accepts it into review.
      await page.locator('.file-drop input[type="file"]').setInputFiles(apkgPath);
      await expect(page.locator('.anki-review')).toBeVisible({ timeout: 20_000 });
      await captureEvidence(page, testInfo, 'web-free-02-review');

      await page.locator('.anki-review button.import-btn').click();
      await expect(page.locator('.anki-progress')).toBeVisible({ timeout: 20_000 });
      await page.waitForTimeout(800);
      await captureEvidence(page, testInfo, 'web-free-03-progress-after-submit');

      // Wait for the server to reject either at upload-session creation (e.g., 400 anki_file_too_large_free)
      // or during Cloud Run parsing after upload (e.g., anki_too_many_free on 7,001 cards),
      // transitioning seamlessly into the Design 1B Mopiq Plus limit screen (`data-hero="plus"`).
      const hero = page.locator('.anki-progress .hero-art');
      await expect
        .poll(
          async () => {
            const state = await hero.getAttribute('data-hero');
            if (state === 'done') {
              throw new Error(`Expected Free user Captain Hook import to be stopped, but it succeeded (deckId=${capturedDeckId})`);
            }
            if (state === 'error') {
              const title = (await page.locator('.anki-progress .ap-title').textContent())?.trim() || '';
              throw new Error(`Expected Design 1B Mopiq Plus upsell UI (data-hero="plus"), but got fatal error UI: ${title}`);
            }
            return state;
          },
          { timeout: 360_000, intervals: [500, 1000, 2000] },
        )
        .toBe('plus');

      // Pause briefly so the screen recording clearly shows the Design 1B Plus limit screen.
      await page.waitForTimeout(2200);
      await captureEvidence(page, testInfo, 'web-free-04-plus-limit-light');
      await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
      await page.waitForTimeout(450);
      await captureEvidence(page, testInfo, 'web-free-04-plus-limit-dark');
      await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
      await page.waitForTimeout(400);
      await testInfo.attach('web-free-pick-hint.txt', { body: pickDropHintText, contentType: 'text/plain' });
    });

    await test.step('3. Inspect Mopiq Plus Limit UI & server rejection behavior', async () => {
      const uiSnapshot = await page.locator('.anki-progress').evaluate((root) => {
        const title = root.querySelector('.ap-title')?.textContent?.trim() || '';
        const subtitle = root.querySelector('.ap-subtitle')?.textContent?.trim() || '';
        const meterLabel = root.querySelector('.meter-label')?.textContent?.trim() || '';
        const meterValue = root.querySelector('.meter-value')?.textContent?.trim() || '';
        const caps = [...root.querySelectorAll('.bar-cap')].map((el) => el.textContent?.trim() || '');
        const overflowNote = root.querySelector('.overflow-badge')?.textContent?.trim() || '';
        const buttons = [...root.querySelectorAll('button')].map((b) => b.textContent?.trim() || '');
        const hasUpgradeCta = buttons.some((b) => /upgrade to mopiq plus/i.test(b));
        const hasSecondaryCta = buttons.some((b) => /choose a smaller file/i.test(b));
        return { title, subtitle, meterLabel, meterValue, caps, overflowNote, buttons, hasUpgradeCta, hasSecondaryCta };
      });
      const pillText = (await page.locator('.sheet-status-pill.tone-plus').textContent())?.trim() || '';
      expect(pillText).toMatch(/Mopiq Plus/i);
      expect(uiSnapshot.title).toBe('This deck needs Mopiq Plus');
      expect(uiSnapshot.hasUpgradeCta, 'Design 1B screen must render Upgrade to Mopiq Plus CTA').toBe(true);
      expect(uiSnapshot.hasSecondaryCta, 'Design 1B screen must render Choose a smaller file CTA').toBe(true);
      expect(uiSnapshot.caps.length).toBe(2);
      expect(uiSnapshot.overflowNote).toMatch(/Mopiq Plus/i);

      const rejectedAtUploadSession = Boolean(
        uploadSessionResp && uploadSessionResp.status >= 400,
      );
      let serverJob: {
        status?: string;
        progress?: number;
        error_code?: string;
        error_message?: string;
        inserted_cards?: number;
      } | null = null;
      let placeholderDeckCleanedUp: boolean | null = null;
      let cloudRunRejectedLog: CloudRunLogEntry | null = null;

      if (rejectedAtUploadSession) {
        const body = (uploadSessionResp?.body || {}) as { code?: string; error?: string; maxBytes?: number };
        expect(uploadSessionResp?.status, 'Upload session must reject oversized Free archive with HTTP 400').toBe(400);
        expect(body.code, 'Upload session rejection code must be anki_file_too_large_free').toBe('anki_file_too_large_free');
        expect(importStartResp, 'Client must NOT call import_anki_package after upload-session rejection').toBeNull();
        expect(gcsPutCount + tusPatchCount, 'Client must upload 0 chunks when upload session is rejected').toBe(0);
      } else {
        expect(capturedJobId, 'Expected a magic_import_jobs jobId when upload succeeded').not.toBe('');
        const jobRows = await supabaseRpc<Array<{
          status?: string;
          progress?: number;
          error_code?: string;
          error_message?: string;
          inserted_cards?: number;
        }>>(capturedAccessToken, 'get_magic_import_job', { p_job_id: capturedJobId });
        serverJob = (Array.isArray(jobRows) ? jobRows[0] : jobRows) ?? null;
        expect(serverJob?.status, 'Free import job must fail on server').toBe('failed');
        expect(serverJob?.error_code, 'Server must reject Captain Hook for Free user with anki_too_many_free').toBe('anki_too_many_free');
        expect(serverJob?.error_message || '').toMatch(/7,001/);
        expect(serverJob?.error_message || '').toMatch(/2,000/);

        const deckRows = await supabaseRpc<Array<Record<string, unknown>>>(
          capturedAccessToken,
          'get_user_deck',
          { p_deck_id: capturedDeckId },
        );
        const remaining = Array.isArray(deckRows) ? deckRows.length : (deckRows ? 1 : 0);
        placeholderDeckCleanedUp = remaining === 0;
        expect(remaining, 'Empty deck must be deleted on rejection').toBe(0);

        if (process.env.E2E_SKIP_CLOUD_RUN_CHECK !== '1') {
          const filter = [
            'resource.type="cloud_run_revision"',
            `resource.labels.service_name="${CLOUD_RUN_SERVICE}"`,
            `jsonPayload.jobId="${capturedJobId}"`,
          ].join(' AND ');
          await expect
            .poll(
              async () => {
                const entries = await queryCloudRunLogs(filter);
                cloudRunRejectedLog = entries.find((e) => e.jsonPayload?.msg === 'anki_import_rejected') ?? null;
                return Boolean(cloudRunRejectedLog);
              },
              { timeout: 45_000, intervals: [2000, 4000, 6000] },
            )
            .toBe(true);
        }
      }

      const report = {
        tier: 'free',
        apkgPath,
        rejectionStage: rejectedAtUploadSession ? 'create_import_upload_session_v1 (pre-upload)' : 'cloud_run_parse (post-upload)',
        uploadSessionResp,
        gcsPutCount,
        tusPatchCount,
        importStartResp,
        capturedJobId,
        capturedDeckId,
        capturedStoragePath,
        serverJob,
        placeholderDeckCleanedUp,
        jobPollHistory,
        cloudRunRejectedLog: cloudRunRejectedLog ? (cloudRunRejectedLog as CloudRunLogEntry).jsonPayload : null,
        uiSnapshot,
      };
      console.log('[WEB-CAPTAIN-HOOK-FREE-REPORT]', JSON.stringify(report, null, 2));
      await testInfo.attach('web-free-report.json', {
        body: JSON.stringify(report, null, 2),
        contentType: 'application/json',
      });
      const evidenceDir = (process.env.E2E_EVIDENCE_DIR || '').trim();
      if (evidenceDir) {
        mkdirSync(evidenceDir, { recursive: true });
        writeFileSync(join(evidenceDir, 'web-free-report.json'), JSON.stringify(report, null, 2));
      }

      // 4. Tap "Upgrade to Mopiq Plus" and confirm clean handoff to /pricing on the recording.
      await page.locator('.anki-progress button.cta-plus').click();
      await expect(page).toHaveURL(/\/pricing/, { timeout: 20_000 });
      await page.waitForTimeout(1500);
      await captureEvidence(page, testInfo, 'web-free-05-pricing-handoff');
    });
  } finally {
    if (disposable) {
      page.off('response', disposable.observe);
      await disposable.cleanup();
      await testInfo.attach('disposable-account-cleanup', {
        body: JSON.stringify(disposable.summary(), null, 2),
        contentType: 'application/json',
      });
    }
  }
});

test('Premium (Plus) user: imports Captain Hook .apkg end-to-end and verifies Cloud Run, Supabase, and Website UI', async ({ page }, testInfo) => {
  test.skip(
    process.env.E2E_ANKI_LIVE !== '1',
    'Set E2E_ANKI_LIVE=1 (and E2E_ANKI_EMAIL + E2E_ANKI_PASSWORD or E2E_MANUAL_LOGIN=1) to run the live Captain Hook .apkg E2E test.',
  );

  const apkgPath = process.env.E2E_APKG_PATH || DEFAULT_APKG_PATH;
  const existingDeckId = (process.env.E2E_EXISTING_DECK_ID || '').trim();
  if (!existingDeckId && !existsSync(apkgPath)) {
    throw new Error(`APKG file not found at ${apkgPath}`);
  }

  // Track any broken local/Supabase image responses or 429 rate-limit errors during UI verification
  const badResponses: Array<{ status: number; url: string }> = [];
  const consoleErrors: string[] = [];
  const mediaApiCalls: Array<{ fileNames: string[] | null; targeted: boolean | null; status: number }> = [];
  let capturedAccessToken = '';
  let capturedJobId = (process.env.E2E_EXISTING_JOB_ID || '').trim();
  let capturedDeckId = existingDeckId;
  let capturedStoragePath = '';
  let gcsPutCount = 0;
  let tusPatchCount = 0;

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('response', (res: Response) => {
    const url = res.url();
    const status = res.status();
    if (url.includes('storage.googleapis.com') && res.request().method() === 'PUT' && (res.ok() || status === 308)) {
      gcsPutCount += 1;
    }
    if (url.includes('/storage/v1/upload/resumable') && res.request().method() === 'PATCH' && res.ok()) {
      tusPatchCount += 1;
    }
    if (url.includes('/functions/v1/create_import_upload_session_v1') && res.request().method() === 'POST' && res.ok()) {
      void res.json().then((data) => {
        if (data?.storagePath) capturedStoragePath = String(data.storagePath);
      }).catch(() => {});
    }
    if (url.includes('getSupabaseTokensV1') && res.ok()) {
      void res.json().then((data) => {
        const session = data?.result || data?.data;
        if (session?.access_token) capturedAccessToken = session.access_token;
      }).catch(() => {});
    }
    if (url.includes('/functions/v1/get_deck_media_urls') && res.request().method() === 'POST') {
      let sentFileNames: string[] | null = null;
      try {
        const reqBody = res.request().postDataJSON();
        if (Array.isArray(reqBody?.fileNames)) sentFileNames = reqBody.fileNames;
      } catch {
        // ignore non-json
      }
      const entry: { fileNames: string[] | null; targeted: boolean | null; status: number } = {
        fileNames: sentFileNames,
        targeted: null,
        status,
      };
      mediaApiCalls.push(entry);
      if (res.ok()) {
        void res.json().then((data) => {
          if (typeof data?.targeted === 'boolean') entry.targeted = data.targeted;
        }).catch(() => {});
      }
    }
    if (url.includes('/functions/v1/import_anki_package') && res.request().method() === 'POST') {
      void res.json().then((data) => {
        if (data?.jobId) capturedJobId = String(data.jobId);
        if (data?.deckId) capturedDeckId = String(data.deckId);
        if (data?.storagePath) capturedStoragePath = String(data.storagePath);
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

  await test.step('1. Sign in to Plus account on website', async () => {
    await page.goto('/decks');
    const signedIn = await page.getByRole('button', { name: /Add a deck/i }).isVisible().catch(() => false);
    if (!signedIn) {
      const email = process.env.E2E_ANKI_EMAIL || '';
      const password = process.env.E2E_ANKI_PASSWORD || '';
      if (email && password) {
        const loginDialog = page.getByRole('dialog', { name: /Log in/i });
        const alreadyOpen = await loginDialog.waitFor({ state: 'visible', timeout: 4_000 }).then(() => true).catch(() => false);
        if (!alreadyOpen) {
          await page.getByRole('button', { name: /Sign in/i }).first().click();
        }
        await expect(loginDialog).toBeVisible({ timeout: 15_000 });
        await loginDialog.getByLabel(/Email/i).fill(email);
        await loginDialog.getByLabel(/Password/i).fill(password);
        await loginDialog.getByRole('button', { name: /Log in|Sign in/i }).click();
        await expect(loginDialog).toBeHidden({ timeout: 60_000 });
        await expect(page).toHaveURL(/\/(decks|onboarding)/, { timeout: 60_000 });
        if (/\/onboarding/.test(page.url())) {
          await completeWebOnboarding(page);
        }
        await expect(page).toHaveURL(/\/decks/, { timeout: 60_000 });
        await expect(page.getByRole('button', { name: /Add a deck/i })).toBeVisible({ timeout: 60_000 });
      } else if (process.env.E2E_MANUAL_LOGIN === '1') {
        // Headed mode: wait up to 3 minutes for the developer to log in manually
        await expect(page.getByRole('button', { name: /Add a deck/i })).toBeVisible({ timeout: 180_000 });
      } else {
        throw new Error(
          'Not signed in. Provide E2E_ANKI_EMAIL & E2E_ANKI_PASSWORD, E2E_STORAGE_STATE, or E2E_MANUAL_LOGIN=1.',
        );
      }
    }
    if (!capturedAccessToken) {
      capturedAccessToken = await readSupabaseAccessTokenFromPage(page);
    }
    expect(capturedAccessToken, 'Must have authenticated Supabase access token').not.toBe('');
  });

  if (!existingDeckId) {
    await test.step('2. Upload Captain Hook .apkg (271 MB) via Website UI and wait for completion', async () => {
      await page.getByRole('button', { name: /Add a deck/i }).click();
      await page.locator('button.option.magic').click();
      await page.locator('button.magic-row').filter({ hasText: /^Anki$/i }).click();

      const dropHint = page.locator('.drop-hint');
      await expect(dropHint).toContainText(/3 GB/i, { timeout: 10_000 });
      await captureEvidence(page, testInfo, 'web-premium-01-pick');

      // Pick the real 271 MB .apkg archive -> Review screen
      await page.locator('.file-drop input[type="file"]').setInputFiles(apkgPath);
      await expect(page.locator('.anki-review')).toBeVisible({ timeout: 20_000 });
      await captureEvidence(page, testInfo, 'web-premium-02-review');

      const importStartedPromise = page.waitForResponse(
        (res) => res.url().includes('/functions/v1/import_anki_package') && res.request().method() === 'POST',
        { timeout: 300_000 },
      );

      await page.locator('.anki-review button.import-btn').click();

      // Verify choreographed upload progress screen appears in UI
      await expect(page.locator('.anki-progress')).toBeVisible({ timeout: 30_000 });
      await page.waitForTimeout(1500);
      await captureEvidence(page, testInfo, 'web-premium-03-uploading');

      const importRes = await importStartedPromise;
      expect([200, 202], `import_anki_package must accept the uploaded .apkg (got ${importRes.status()})`).toContain(importRes.status());
      const importBody = (await importRes.json()) as { jobId?: string; deckId?: string };
      capturedJobId = String(importBody.jobId || capturedJobId);
      capturedDeckId = String(importBody.deckId || capturedDeckId);
      expect(capturedJobId, 'import_anki_package must return jobId').not.toBe('');
      expect(capturedDeckId, 'import_anki_package must return deckId').not.toBe('');
      expect(
        gcsPutCount + tusPatchCount,
        `271 MB .apkg must upload via multi-chunk resumable upload (gcs=${gcsPutCount}, tus=${tusPatchCount})`,
      ).toBeGreaterThanOrEqual(25);

      await page.waitForTimeout(1500);
      await captureEvidence(page, testInfo, 'web-premium-04-importing');

      // Wait for Cloud Run worker to finish and Done screen to appear
      await expect(page.locator('.anki-progress .hero-art[data-hero="done"]')).toBeVisible({ timeout: 420_000 });
      await page.waitForTimeout(500);
      await captureEvidence(page, testInfo, 'web-premium-05-done');

      await page.locator('.anki-progress button.cta-btn').click();
      await expect(page).toHaveURL(new RegExp(`/decks/${capturedDeckId}`), { timeout: 60_000 });
      await expect(page.getByText(new RegExp(`${EXPECTED_CARD_COUNT}`)).first()).toBeVisible({ timeout: 30_000 });
      await captureEvidence(page, testInfo, 'web-premium-06-deck-detail');
    });
  } else {
    await page.goto(`/decks/${capturedDeckId}`);
    await expect(page.getByText(new RegExp(`${EXPECTED_CARD_COUNT}`)).first()).toBeVisible({ timeout: 30_000 });
  }

  await test.step('3. Verify Cloud Run logs (anki_import_done, 0 failures, 0 warnings)', async () => {
    if (process.env.E2E_SKIP_CLOUD_RUN_CHECK === '1') return;
    const filter = [
      'resource.type="cloud_run_revision"',
      `resource.labels.service_name="${CLOUD_RUN_SERVICE}"`,
      `jsonPayload.deckId="${capturedDeckId}"`,
    ].join(' AND ');

    let doneEntry: CloudRunLogEntry | undefined;
    let failedEntries: CloudRunLogEntry[] = [];
    // Allow a few seconds for Cloud Logging ingestion
    await expect
      .poll(
        async () => {
          const entries = await queryCloudRunLogs(filter);
          doneEntry = entries.find((e) => e.jsonPayload?.msg === 'anki_import_done');
          failedEntries = entries.filter((e) =>
            ['anki_import_failed', 'anki_media_upload_failed', 'anki_media_prepare_failed'].includes(
              e.jsonPayload?.msg || '',
            ),
          );
          return Boolean(doneEntry);
        },
        { timeout: 45_000, intervals: [2000, 4000, 6000] },
      )
      .toBe(true);

    expect(doneEntry?.jsonPayload?.cards).toBe(EXPECTED_CARD_COUNT);
    expect(doneEntry?.jsonPayload?.warnings).toBe(0);
    expect(doneEntry?.jsonPayload?.mediaFiles || 0).toBeGreaterThanOrEqual(2750);
    expect(failedEntries, `Unexpected Cloud Run error logs: ${JSON.stringify(failedEntries)}`).toHaveLength(0);
  });

  let mediaMap: Record<string, string> = {};
  await test.step('4. Verify Supabase deck, all 7,001 cards, all media URLs, and staging cleanup', async () => {
    if (capturedJobId) {
      const jobRows = await supabaseRpc<Array<{ status?: string; progress?: number; inserted_cards?: number; warning_messages?: string[] }>>(
        capturedAccessToken,
        'get_magic_import_job',
        { p_job_id: capturedJobId },
      );
      const job = Array.isArray(jobRows) ? jobRows[0] : jobRows;
      expect(job?.status).toBe('done');
      expect(job?.progress).toBe(100);
      expect(job?.inserted_cards).toBe(EXPECTED_CARD_COUNT);
      expect(job?.warning_messages || []).toHaveLength(0);
    }

    const deckRows = await supabaseRpc<Array<{ card_count?: number; decks?: Record<string, unknown> }>>(
      capturedAccessToken,
      'get_user_deck',
      { p_deck_id: capturedDeckId },
    );
    const deck = Array.isArray(deckRows) ? deckRows[0] : deckRows;
    expect(deck?.card_count, 'deck_versions.card_count must equal 7001').toBe(EXPECTED_CARD_COUNT);
    expect(Object.keys(deck?.decks || {}).length, 'Subdeck tree must be preserved').toBeGreaterThanOrEqual(100);

    const subdeckRows = await supabaseRpc<Array<{ subdeck_id?: number; card_count?: number }>>(
      capturedAccessToken,
      'get_deck_subdeck_card_counts',
      { p_deck_id: capturedDeckId },
    );
    const subdeckSum = (subdeckRows || []).reduce((acc, r) => acc + (Number(r.card_count) || 0), 0);
    expect(subdeckSum, 'Sum of subdeck card counts must equal 7001').toBe(EXPECTED_CARD_COUNT);

    // Fetch ALL 7,001 cards from Supabase and validate every single one
    const allCards = await fetchAllBundleCards(capturedAccessToken, capturedDeckId);
    expect(allCards.length, 'Every single card must be present in cards_static').toBe(EXPECTED_CARD_COUNT);

    mediaMap = await fetchFullMediaMap(capturedAccessToken, capturedDeckId);
    expect(Object.keys(mediaMap).length, 'All unique hashed media files must be signed by get_deck_media_urls').toBeGreaterThanOrEqual(2750);

    let ioEnhancedCount = 0;
    let clozeCount = 0;
    const unrewrittenLocalMedia: Array<{ cardId: string; src: string }> = [];
    const missingFromMediaMap: Array<{ cardId: string; src: string }> = [];
    const forbiddenMarkup: Array<{ cardId: string; snippet: string }> = [];

    for (const card of allCards) {
      const q = card.question || '';
      const a = card.answer || '';
      const combined = `${q}\n${a}`;

      if (/<script\b|javascript:/i.test(combined)) {
        forbiddenMarkup.push({ cardId: card.id, snippet: combined.slice(0, 120) });
      }
      // Check no unrendered non-cloze Mustache tags remain
      for (const m of combined.matchAll(/\{\{([^{}]+)\}\}/g)) {
        if (!/^c\d+::/i.test(m[1])) {
          forbiddenMarkup.push({ cardId: card.id, snippet: m[0] });
        }
      }
      if (/\{\{c\d+::/i.test(combined)) clozeCount += 1;

      if (card.note_model_id === '1621535463523') {
        ioEnhancedCount += 1;
        expect(q, `IO Enhanced card ${card.id} must have .io-enhanced-frame on front`).toContain('io-enhanced-frame');
        expect(a, `IO Enhanced card ${card.id} must have .io-enhanced-frame on back`).toContain('io-enhanced-frame');
        expect(q, `IO Enhanced card ${card.id} must not expose raw ID on front`).not.toMatch(/^[a-f0-9]{32}-(ao|oa)-\d+$/i);
      }

      for (const src of extractImgSrcs(combined)) {
        if (/^https?:|^data:|^blob:/i.test(src)) continue;
        if (KNOWN_MISSING_IN_SOURCE_APKG.has(src)) continue;
        if (!/^[a-f0-9]{20}\.[a-z0-9]+$/i.test(src)) {
          unrewrittenLocalMedia.push({ cardId: card.id, src });
        } else if (!mediaMap[src]) {
          missingFromMediaMap.push({ cardId: card.id, src });
        }
      }
    }

    expect(ioEnhancedCount, 'All 22 Image Occlusion Enhanced cards must be preserved').toBe(EXPECTED_IO_ENHANCED_COUNT);
    expect(clozeCount, 'All 2,608 Cloze cards must be preserved').toBe(EXPECTED_CLOZE_COUNT);
    expect(forbiddenMarkup, `Forbidden/unrendered markup found: ${JSON.stringify(forbiddenMarkup.slice(0, 5))}`).toHaveLength(0);
    expect(
      unrewrittenLocalMedia,
      `Un-rewritten local media filenames (apostrophe/SVG bug!): ${JSON.stringify(unrewrittenLocalMedia.slice(0, 10))}`,
    ).toHaveLength(0);
    expect(
      missingFromMediaMap,
      `Hashed media missing from get_deck_media_urls: ${JSON.stringify(missingFromMediaMap.slice(0, 10))}`,
    ).toHaveLength(0);

    // Spot-check HTTP 200 on the 2 Adobe Illustrator SVGs + Hooke's Law + Avogadro's Number + an IO mask
    const spotChecks = [
      allCards.find((c) => (c.question || '').includes('What property does chromatography separate samples based on?')),
      allCards.find((c) => (c.question || '').includes('How do the mobile and stationary phase work together')),
      allCards.find((c) => (c.question || '').includes("Hooke's law")),
      allCards.find((c) => (c.question || '').includes("Avogadro's number")),
      allCards.find((c) => c.note_model_id === '1621535463523'),
    ];
    for (const card of spotChecks) {
      expect(card, 'Expected spot-check card to exist in Supabase').toBeTruthy();
      const srcs = extractImgSrcs(`${card?.question || ''}\n${card?.answer || ''}`).filter(
        (s) => !/^https?:|^data:|^blob:/i.test(s),
      );
      expect(srcs.length, `Spot-check card ${card?.id} must have local media`).toBeGreaterThan(0);
      for (const fileName of srcs) {
        const signedUrl = mediaMap[fileName];
        expect(signedUrl, `Signed URL missing for ${fileName}`).toBeTruthy();
        const head = await fetch(signedUrl, { method: 'GET' });
        expect(head.status, `Signed media GET failed for ${fileName}`).toBe(200);
        const bytes = await head.arrayBuffer();
        expect(bytes.byteLength, `Signed media is empty for ${fileName}`).toBeGreaterThan(100);
      }
    }

    // Verify temporary .apkg upload was removed from Supabase anki-imports staging bucket (when Supabase staging was used)
    if (capturedStoragePath && !/^gcs?:\/\//i.test(capturedStoragePath)) {
      const checkRes = await fetch(`${SUPABASE_URL}/storage/v1/object/authenticated/anki-imports/${capturedStoragePath}`, {
        headers: { Authorization: `Bearer ${capturedAccessToken}`, apikey: SUPABASE_ANON_KEY },
      });
      expect([400, 404], 'Temp .apkg in anki-imports should be cleaned up after import').toContain(checkRes.status);
    }
  });

  await test.step('5. Verify Website UI: previews, IO Enhanced (light+dark), Cloze+image, Cloze-8d4a6, apostrophe images, Adobe SVGs, and Study mode', async () => {
    await page.goto(`/decks/${capturedDeckId}`);
    await expect(page.locator('.card-row button.card-open').first()).toBeVisible({ timeout: 30_000 });

    // 5a. Card list previews must have zero literal &nbsp; and zero raw {{c1::
    const previewTexts = await page.locator('.card-row button.card-open').allInnerTexts();
    for (const text of previewTexts) {
      expect(text, `Card preview leaked &nbsp;: ${text.slice(0, 100)}`).not.toContain('&nbsp;');
      expect(text, `Card preview leaked raw cloze braces: ${text.slice(0, 100)}`).not.toMatch(/\{\{c\d+::/i);
    }

    // 5b. Cloze + apostrophe image ("Hooke's law"): front hides image behind [...], back reveals image & loads it!
    await searchAndOpenFirstCard(page, "Hooke's law");
    const hookeFront = await inspectViewerIframe(page, { expectNoRawCloze: true });
    expect(hookeFront.clozes.join(' ')).toContain('[...]');
    expect(hookeFront.imgs.length, 'Cloze answer image must stay hidden on Front').toBe(0);
    await page.locator('.viewer-root button.hint').click();
    const hookeBack = await inspectViewerIframe(page, { expectNoRawCloze: true, expectImagesLoaded: true });
    expect(hookeBack.imgs.length).toBeGreaterThanOrEqual(1);
    await testInfo.attach('ui-hookes-law-cloze-back', { body: await page.screenshot(), contentType: 'image/png' });
    await page.locator('.viewer-root header button').first().click();

    // 5c. Cloze-8d4a6 ("Flynn effect"): no duplicated front on back + SVG image loads
    await searchAndOpenFirstCard(page, 'Flynn effect');
    const flynnFront = await inspectViewerIframe(page, { expectNoRawCloze: true });
    expect(flynnFront.clozes.join(' ')).toContain('[...]');
    await page.locator('.viewer-root button.hint').click();
    const flynnBack = await inspectViewerIframe(page, { expectNoRawCloze: true, expectImagesLoaded: true });
    const flynnOccurrences = (flynnBack.bodyText.match(/Flynn effect/gi) || []).length;
    expect(flynnOccurrences, 'Cloze-8d4a6 back must not duplicate the front question').toBe(1);
    await page.locator('.viewer-root header button').first().click();

    // 5d. Adobe Illustrator SVG ("What property does chromatography separate samples based on?")
    await searchAndOpenFirstCard(page, 'What property does chromatography separate samples based on');
    await page.locator('.viewer-root button.hint').click();
    const svgBack = await inspectViewerIframe(page, { expectNoRawCloze: true, expectImagesLoaded: true });
    expect(svgBack.imgs.some((i) => i.src.includes('.svg')), 'Adobe Illustrator SVG must render on back').toBe(true);
    await page.locator('.viewer-root header button').first().click();

    // 5e. Image Occlusion Enhanced (Light AND Dark mode!)
    await searchAndOpenFirstCard(page, 'NMR Spec');
    const ioFrontLight = await inspectViewerIframe(page, {
      expectNoRawCloze: true,
      expectImagesLoaded: true,
      expectIoEnhanced: true,
    });
    expect(ioFrontLight.bodyText).not.toMatch(/49c25b05f2dc4678bf7aaf2606a29db7-ao-1/i);
    await testInfo.attach('ui-io-enhanced-front-light', { body: await page.screenshot(), contentType: 'image/png' });

    await page.locator('.viewer-root button.hint').click();
    await inspectViewerIframe(page, {
      expectNoRawCloze: true,
      expectImagesLoaded: true,
      expectIoEnhanced: true,
    });
    await testInfo.attach('ui-io-enhanced-back-light', { body: await page.screenshot(), contentType: 'image/png' });

    // Switch to Dark mode via CardViewer menu -> Appearance -> Dark and verify mask stays transparent!
    await page.getByRole('button', { name: /More options/i }).click();
    await page.getByRole('menuitem', { name: /Appearance/i }).click();
    await page.getByRole('menuitemradio', { name: /Dark/i }).click();
    await page.keyboard.press('Escape');
    await inspectViewerIframe(page, {
      expectNoRawCloze: true,
      expectImagesLoaded: true,
      expectIoEnhanced: true,
    });
    await testInfo.attach('ui-io-enhanced-back-dark', { body: await page.screenshot(), contentType: 'image/png' });

    // Switch back to Light mode and close viewer
    await page.getByRole('button', { name: /More options/i }).click();
    await page.getByRole('menuitem', { name: /Appearance/i }).click();
    await page.getByRole('menuitemradio', { name: /Light/i }).click();
    await page.keyboard.press('Escape');
    await page.locator('.viewer-root header button').first().click();

    // 5f. Study mode: open /decks/<deckId>/study, verify first card renders cleanly and reveals cleanly
    await page.goto(`/decks/${capturedDeckId}/study`);
    const studyFrame = page.locator('iframe.card-frame');
    await expect(studyFrame).toBeVisible({ timeout: 30_000 });
    await expect
      .poll(async () => (await studyFrame.getAttribute('srcdoc')) || '', { timeout: 20_000 })
      .not.toContain('{{c1::');
    await page.getByRole('button', { name: /Show answer/i }).click();
    await page.waitForTimeout(500);
    const studyBackSrcdoc = (await studyFrame.getAttribute('srcdoc')) || '';
    expect(studyBackSrcdoc, 'Study back must not show raw cloze syntax').not.toMatch(/\{\{c\d+::/i);
    await testInfo.attach('ui-study-mode-back', { body: await page.screenshot(), contentType: 'image/png' });

    expect(badResponses, `Saw 429 or failed Supabase media responses: ${JSON.stringify(badResponses)}`).toHaveLength(0);
    if (mediaApiCalls.length > 0) {
      expect(
        mediaApiCalls.every((c) => c.status === 200),
        `get_deck_media_urls returned non-200: ${JSON.stringify(mediaApiCalls)}`,
      ).toBe(true);
      if (mediaApiCalls.some((c) => c.targeted === true)) {
        expect(
          mediaApiCalls.every((c) => Array.isArray(c.fileNames)),
          `Expected targeted fileNames on every UI get_deck_media_urls request: ${JSON.stringify(mediaApiCalls)}`,
        ).toBe(true);
      }
    }
    const nonExternalConsoleErrors = consoleErrors.filter((e) => !/quizlet|glogster|bbc\.co\.uk|researchgate/i.test(e));
    expect(nonExternalConsoleErrors, `Unexpected console errors: ${JSON.stringify(nonExternalConsoleErrors)}`).toHaveLength(0);
  });

  if (!existingDeckId && process.env.E2E_KEEP_DECK !== '1') {
    await test.step('6. Clean up temporary E2E deck from Settings', async () => {
      await page.goto(`/decks/${capturedDeckId}`);
      await page.getByRole('button', { name: /Settings/i }).click();
      await page.getByRole('button', { name: /Delete deck/i }).click();
      const confirm = page.getByRole('dialog').last();
      await confirm.getByRole('button', { name: /Delete/i }).click();
      await expect(page).toHaveURL(/\/decks$/, { timeout: 30_000 });
    });
  }
});
