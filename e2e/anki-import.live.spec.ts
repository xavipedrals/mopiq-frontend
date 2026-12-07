import { execFile } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { test, expect, type Page, type Response } from '@playwright/test';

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

test('imports Captain Hook .apkg end-to-end and verifies Cloud Run, Supabase, and Website UI', async ({ page }, testInfo) => {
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
  let tusPatchCount = 0;

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('response', (res: Response) => {
    const url = res.url();
    const status = res.status();
    if (url.includes('/storage/v1/upload/resumable') && res.request().method() === 'PATCH' && res.ok()) {
      tusPatchCount += 1;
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
        if (!(await loginDialog.isVisible().catch(() => false))) {
          await page.getByRole('button', { name: /Sign in/i }).first().click();
        }
        await expect(loginDialog).toBeVisible({ timeout: 15_000 });
        await loginDialog.getByLabel(/Email/i).fill(email);
        await loginDialog.getByLabel(/Password/i).fill(password);
        await loginDialog.getByRole('button', { name: /Log in|Sign in/i }).click();
        await expect(page).toHaveURL(/\/decks/, { timeout: 60_000 });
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

      const importStartedPromise = page.waitForResponse(
        (res) => res.url().includes('/functions/v1/import_anki_package') && res.request().method() === 'POST',
        { timeout: 300_000 },
      );

      // Upload the real 271 MB .apkg archive
      await page.locator('.file-drop input[type="file"]').setInputFiles(apkgPath);

      // Verify live TUS resumable upload progress appears in UI
      await expect(page.locator('.import-wait')).toBeVisible({ timeout: 30_000 });

      const importRes = await importStartedPromise;
      expect(importRes.status(), 'import_anki_package must accept the uploaded .apkg with HTTP 202').toBe(202);
      const importBody = (await importRes.json()) as { jobId?: string; deckId?: string };
      capturedJobId = String(importBody.jobId || capturedJobId);
      capturedDeckId = String(importBody.deckId || capturedDeckId);
      expect(capturedJobId, 'import_anki_package must return jobId').not.toBe('');
      expect(capturedDeckId, 'import_anki_package must return deckId').not.toBe('');
      expect(tusPatchCount, '271 MB .apkg must upload via multi-chunk TUS resumable PATCHes').toBeGreaterThanOrEqual(40);

      // Wait for Cloud Run worker to finish and the UI to open the imported deck
      await expect(page).toHaveURL(new RegExp(`/decks/${capturedDeckId}`), { timeout: 360_000 });
      await expect(page.getByText(new RegExp(`${EXPECTED_CARD_COUNT}`)).first()).toBeVisible({ timeout: 30_000 });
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

    // Verify temporary .apkg upload was removed from anki-imports staging bucket
    if (capturedStoragePath) {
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
