import { test, expect, type Page, type Route } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const FIREBASE_UID = 'fb-e2e-on-demand-user';
const SUPABASE_UID = '00000000-0000-4000-8000-00000000e2e1';
const DECK_ID = '00000000-0000-4000-8000-00000000dec1';
const TOTAL_MEDIA_FILES = 2755;

function makeJwt(payload: Record<string, unknown>): string {
  const b64 = (obj: Record<string, unknown>) =>
    Buffer.from(JSON.stringify(obj)).toString('base64url');
  const sig = Buffer.from('e2e-mock-signature-32bytes-ok!!').toString('base64url');
  return `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(payload)}.${sig}`;
}

function makeDiagramSvg(label: string, accent: string, subtitle: string): Buffer {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="240" viewBox="0 0 520 240">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0.04"/>
      </linearGradient>
    </defs>
    <rect x="6" y="6" width="508" height="228" rx="18" fill="url(#bg)" stroke="${accent}" stroke-width="3"/>
    <circle cx="72" cy="120" r="34" fill="${accent}" opacity="0.9"/>
    <text x="72" y="128" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="700" fill="#ffffff">WebP</text>
    <text x="130" y="108" font-family="system-ui, -apple-system, sans-serif" font-size="26" font-weight="700" fill="#1e293b">${label}</text>
    <text x="130" y="142" font-family="system-ui, -apple-system, sans-serif" font-size="16" fill="#475569">${subtitle}</text>
  </svg>`;
  return Buffer.from(svg, 'utf8');
}

interface MediaCallRecord {
  fileNames: string[] | null;
  cursor: string | null;
  limit: number | null;
}

const SAMPLE_CARDS = [
  {
    id: 'card-01',
    position: 1,
    question: `<div>Hooke's law relates restoring force to what physical quantity?<br><img src="hookes_law_01.png"></div>`,
    answer: `<div>Displacement from equilibrium: <b>F = -kx</b>.<br><img src="hookes_law_01_back.png"></div>`,
    label: "Hooke's Law (F = -kx)",
    accent: '#2563eb',
    files: ['hookes_law_01.png', 'hookes_law_01_back.png'],
  },
  {
    id: 'card-02',
    position: 2,
    question: `<div>What property does chromatography separate samples based on?<br><img src="chrom_02.png"></div>`,
    answer: `<div>Polarity &amp; differential affinity between mobile and stationary phases.<br><img src="chrom_02_back.png"></div>`,
    label: 'Chromatography Phases',
    accent: '#059669',
    files: ['chrom_02.png', 'chrom_02_back.png'],
  },
  {
    id: 'card-03',
    position: 3,
    question: `<div>Identify the synaptic cleft structure shown below:<br><img src="synapse_03.png"></div>`,
    answer: `<div>Neurotransmitter vesicles fuse at the presynaptic terminal.<br><img src="synapse_03_back.png"></div>`,
    label: 'Synaptic Cleft Diagram',
    accent: '#7c3aed',
    files: ['synapse_03.png', 'synapse_03_back.png'],
  },
  {
    id: 'card-04',
    position: 4,
    question: `<div>Which phase aligns chromosomes along the metaphase plate?<br><img src="mitosis_04.png"></div>`,
    answer: `<div>Metaphase — spindle fibers attach to kinetochores.<br><img src="mitosis_04_back.png"></div>`,
    label: 'Metaphase Alignment',
    accent: '#d97706',
    files: ['mitosis_04.png', 'mitosis_04_back.png'],
  },
  {
    id: 'card-05',
    position: 5,
    question: `<div>What is the role of ATP synthase in oxidative phosphorylation?<br><img src="atp_05.png"></div>`,
    answer: `<div>Uses proton gradient across inner mitochondrial membrane to synthesize ATP.<br><img src="atp_05_back.png"></div>`,
    label: 'ATP Synthase Complex',
    accent: '#dc2626',
    files: ['atp_05.png', 'atp_05_back.png'],
  },
];

function buildBrowseRows() {
  return SAMPLE_CARDS.map((card) => ({
    id: card.id,
    question: card.question,
    answer: card.answer,
    note_fields: [card.question, card.answer],
    position: card.position,
    has_image: true,
    has_audio: false,
    template_index: 0,
    subdeck_id: 0,
    note_id: `note-${card.id}`,
    note_guid: `guid-${card.id}`,
    note_model_id: '0',
    note_tags: ['e2e'],
    state: 'NEW',
    review_count: 0,
    due_date: null,
    updated_at: '2026-12-07T08:00:00Z',
    total_count: SAMPLE_CARDS.length,
  }));
}

async function setupMockedApp(page: Page, options: { targetedServer: boolean }) {
  const mediaCalls: MediaCallRecord[] = [];
  const downloadedFiles: string[] = [];
  const svgByName = new Map<string, Buffer>();
  for (const card of SAMPLE_CARDS) {
    for (const fileName of card.files) {
      const side = fileName.includes('_back') ? 'Answer diagram (on-demand)' : 'Question diagram (on-demand)';
      svgByName.set(fileName, makeDiagramSvg(card.label, card.accent, `${fileName} · ${side}`));
    }
  }

  // Simulate 2,755 media files stored in the deck (like Captain Hook)
  const allDeckFileNames = [
    ...Array.from({ length: TOTAL_MEDIA_FILES - svgByName.size }, (_, i) => `unused_media_${String(i).padStart(4, '0')}.png`),
    ...svgByName.keys(),
  ];

  const exp = Math.floor(Date.now() / 1000) + 3600;
  const firebaseIdToken = makeJwt({ sub: FIREBASE_UID, user_id: FIREBASE_UID, email: 'e2e@mopiq.test', exp });
  const supabaseAccessToken = makeJwt({
    sub: SUPABASE_UID,
    aud: 'authenticated',
    role: 'authenticated',
    email: 'e2e@mopiq.test',
    app_metadata: { firebase_uid: FIREBASE_UID },
    user_metadata: { firebase_uid: FIREBASE_UID },
    exp,
  });

  await page.addInitScript(({ fbUid, sbUid }) => {
    localStorage.setItem('mopiq-language', 'en');
    localStorage.setItem('mopiq-theme', 'light');
    localStorage.setItem('mopiq-analytics-consent', 'denied');
    localStorage.setItem(`mopiq.studyTutorial.${fbUid}`, 'complete');
    localStorage.setItem(`mopiq.studyTutorial.${sbUid}`, 'complete');
  }, { fbUid: FIREBASE_UID, sbUid: SUPABASE_UID });

  const fulfillJson = (route: Route, body: unknown, status = 200) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify(body),
    });

  await page.route('**/*identitytoolkit.googleapis.com/**', async (route) => {
    const url = route.request().url();
    if (url.includes('accounts:signInWithPassword')) {
      return fulfillJson(route, {
        kind: 'identitytoolkit#VerifyPasswordResponse',
        localId: FIREBASE_UID,
        email: 'e2e@mopiq.test',
        displayName: 'E2E Tester',
        idToken: firebaseIdToken,
        registered: true,
        refreshToken: 'e2e-fb-refresh',
        expiresIn: '3600',
      });
    }
    if (url.includes('accounts:lookup')) {
      return fulfillJson(route, {
        kind: 'identitytoolkit#GetAccountInfoResponse',
        users: [{
          localId: FIREBASE_UID,
          email: 'e2e@mopiq.test',
          displayName: 'E2E Tester',
          emailVerified: true,
          validSince: '1700000000',
          lastLoginAt: String(Date.now()),
          createdAt: '1700000000000',
        }],
      });
    }
    return fulfillJson(route, {});
  });

  await page.route('**/*securetoken.googleapis.com/**', async (route) =>
    fulfillJson(route, {
      access_token: firebaseIdToken,
      id_token: firebaseIdToken,
      refresh_token: 'e2e-fb-refresh',
      expires_in: '3600',
      token_type: 'Bearer',
      user_id: FIREBASE_UID,
    }),
  );

  await page.route('**/*cloudfunctions.net/getSupabaseTokensV1*', async (route) =>
    fulfillJson(route, {
      result: {
        access_token: supabaseAccessToken,
        refresh_token: 'e2e-sb-refresh',
        supabase_uid: SUPABASE_UID,
      },
    }),
  );

  await page.route('**/*supabase.co/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    if (req.method() === 'OPTIONS') {
      return route.fulfill({
        status: 204,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS',
          'access-control-allow-headers': '*',
        },
      });
    }

    if (path.startsWith('/auth/v1/user')) {
      return fulfillJson(route, {
        id: SUPABASE_UID,
        aud: 'authenticated',
        role: 'authenticated',
        email: 'e2e@mopiq.test',
        app_metadata: { firebase_uid: FIREBASE_UID },
        user_metadata: { firebase_uid: FIREBASE_UID, name: 'E2E Tester' },
      });
    }

    if (path.startsWith('/auth/v1/token')) {
      return fulfillJson(route, {
        access_token: supabaseAccessToken,
        refresh_token: 'e2e-sb-refresh',
        token_type: 'bearer',
        expires_in: 3600,
        user: {
          id: SUPABASE_UID,
          aud: 'authenticated',
          role: 'authenticated',
          email: 'e2e@mopiq.test',
          app_metadata: { firebase_uid: FIREBASE_UID },
          user_metadata: { firebase_uid: FIREBASE_UID },
        },
      });
    }

    if (path.startsWith('/storage/v1/object/sign/deck-media/')) {
      const fileName = decodeURIComponent(path.split('/').pop() || '');
      downloadedFiles.push(fileName);
      const body = svgByName.get(fileName) || makeDiagramSvg(fileName, '#64748b', 'Fallback diagram');
      return route.fulfill({
        status: 200,
        contentType: 'image/svg+xml',
        headers: { 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=3600' },
        body,
      });
    }

    if (path.endsWith('/functions/v1/get_user_profile')) {
      return fulfillJson(route, {
        userId: SUPABASE_UID,
        profile: {
          user_id: SUPABASE_UID,
          name: 'E2E Tester',
          onboarding_completed: true,
          is_premium: true,
          has_paid_access: true,
        },
      });
    }

    if (path.endsWith('/functions/v1/get_deck_media_urls')) {
      const body = req.postDataJSON() || {};
      const requestedNames = Array.isArray(body.fileNames) ? body.fileNames : null;
      const cursor = typeof body.cursor === 'string' && body.cursor ? body.cursor : null;
      const limit = Number.isFinite(Number(body.limit)) ? Number(body.limit) : 200;
      mediaCalls.push({ fileNames: requestedNames, cursor, limit });

      const origin = `${url.protocol}//${url.host}`;
      if (options.targetedServer && requestedNames !== null) {
        const files = requestedNames
          .filter((name: string) => svgByName.has(name))
          .map((fileName: string) => ({
            fileName,
            url: `${origin}/storage/v1/object/sign/deck-media/${encodeURIComponent(fileName)}?token=e2e-webp`,
          }));
        return fulfillJson(route, { files, nextCursor: null, targeted: true });
      }

      // Pre-deploy fallback simulation: paginated 200-file cursor scan
      const startIndex = cursor ? allDeckFileNames.indexOf(cursor) + 1 : 0;
      const slice = allDeckFileNames.slice(startIndex, startIndex + limit);
      const nextCursor = startIndex + limit < allDeckFileNames.length ? slice[slice.length - 1] : null;
      return fulfillJson(route, {
        files: slice.map((fileName) => ({
          fileName,
          url: `${origin}/storage/v1/object/sign/deck-media/${encodeURIComponent(fileName)}?token=e2e-legacy`,
        })),
        nextCursor,
      });
    }

    if (path.includes('/functions/v1/')) {
      return fulfillJson(route, { ok: true, flags: [], items: [] });
    }

    if (path.endsWith('/rest/v1/rpc/get_user_deck_list_with_meta')) {
      return fulfillJson(route, [{
        deck_id: DECK_ID,
        name: 'Captain Hook E2E (2,755 Media)',
        topic: 'medicine',
        card_count: SAMPLE_CARDS.length,
        creator_id: SUPABASE_UID,
        content_mode_2: 'postgres',
        extra_config: { newCardsPerDay: 50, maxReviewsPerDay: 200, displayNewCardsInOrder: true },
        stats_available: true,
        new_remaining_today: SAMPLE_CARDS.length,
        review_due_today: 0,
        cards_for_today: SAMPLE_CARDS.length,
      }]);
    }

    if (path.endsWith('/rest/v1/rpc/get_user_deck')) {
      return fulfillJson(route, [{
        id: DECK_ID,
        name: 'Captain Hook E2E (2,755 Media)',
        topic: 'medicine',
        card_count: SAMPLE_CARDS.length,
        creator_id: SUPABASE_UID,
        content_mode_2: 'postgres',
        extra_config: { newCardsPerDay: 50, maxReviewsPerDay: 200, displayNewCardsInOrder: true },
      }]);
    }

    if (path.endsWith('/rest/v1/rpc/browse_deck_cards_v2')) {
      return fulfillJson(route, buildBrowseRows());
    }

    if (path.endsWith('/rest/v1/rpc/get_deck_study_bundle')) {
      return fulfillJson(route, buildBrowseRows());
    }

    if (path.endsWith('/rest/v1/rpc/get_deck_progress_counts')) {
      return fulfillJson(route, [{ new_count: SAMPLE_CARDS.length, learning_count: 0, review_count: 0, mastered_count: 0 }]);
    }

    if (path.endsWith('/rest/v1/rpc/get_user_deck_today_stats')) {
      return fulfillJson(route, [{ studied_today: 0, study_time_seconds: 0, due_today: SAMPLE_CARDS.length }]);
    }

    if (path.endsWith('/rest/v1/rpc/get_user_deck_study_time_summary')) {
      return fulfillJson(route, [{ total_seconds: 0, days_studied: 0 }]);
    }

    if (path.endsWith('/rest/v1/rpc/get_deck_answer_histogram')) {
      return fulfillJson(route, []);
    }

    if (path.endsWith('/rest/v1/rpc/get_deck_subdeck_card_counts')) {
      return fulfillJson(route, []);
    }

    if (path.includes('/rest/v1/')) {
      return fulfillJson(route, []);
    }

    return route.continue();
  });

  // Sign in through the real Login UI
  await page.goto('/login');
  await page.locator('input[type="email"]').fill('e2e@mopiq.test');
  await page.locator('input[type="password"]').fill('Password123!');
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/decks/, { timeout: 20_000 });

  return { mediaCalls, downloadedFiles };
}

async function expectCardIframeImagesLoaded(page: Page, iframeSelector = '.viewer-root iframe, iframe.card-frame') {
  const frameLocator = page.frameLocator(iframeSelector).first();
  await expect.poll(async () => {
    const imgs = frameLocator.locator('img');
    const count = await imgs.count();
    if (count === 0) return false;
    for (let i = 0; i < count; i += 1) {
      const ok = await imgs.nth(i).evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
      if (!ok) return false;
    }
    return true;
  }, { timeout: 15_000 }).toBe(true);
}

test('targeted on-demand + lookahead media avoids 14-page deck scans across Deck Detail, Card Viewer, and Study (light + dark)', async ({ page }, testInfo) => {
  const screenshotDir = process.env.E2E_SCREENSHOT_DIR || '';
  if (screenshotDir) mkdirSync(screenshotDir, { recursive: true });
  const saveShot = async (name: string) => {
    const buf = await page.screenshot({ fullPage: false });
    await testInfo.attach(name, { body: buf, contentType: 'image/png' });
    if (screenshotDir) {
      await page.screenshot({ path: join(screenshotDir, `${name}.png`), fullPage: false });
    }
  };

  const { mediaCalls, downloadedFiles } = await setupMockedApp(page, { targetedServer: true });

  // 1. Open Deck Detail -> only 1 targeted prefetch for top cards (never 14 paginated calls!)
  await page.goto(`/decks/${DECK_ID}`);
  await expect(page.locator('.card-row button.card-open').first()).toBeVisible({ timeout: 20_000 });
  await expect.poll(() => mediaCalls.length, { timeout: 10_000 }).toBeGreaterThanOrEqual(1);
  expect(mediaCalls.length, 'Deck Detail must make only 1 targeted media request, not 14 pages').toBe(1);
  expect(mediaCalls[0].fileNames, 'Deck Detail prefetch must send targeted fileNames').toBeTruthy();
  expect(mediaCalls[0].fileNames!.length).toBeLessThanOrEqual(20);
  expect(mediaCalls[0].cursor).toBeNull();

  // 2. Open Card Viewer on Card #1 -> renders image immediately from prefetched cache (0 extra requests!)
  await page.locator('.card-row button.card-open').first().click();
  await expect(page.locator('.viewer-root iframe').first()).toBeVisible({ timeout: 15_000 });
  await expectCardIframeImagesLoaded(page, '.viewer-root iframe');
  await page.locator('.viewer-root button.hint').click();
  await expectCardIframeImagesLoaded(page, '.viewer-root iframe');
  await saveShot('web-card-viewer-light');

  // Switch to dark mode in Card Viewer and verify visual rendering
  await page.getByRole('button', { name: /More options/i }).click();
  await page.getByRole('menuitem', { name: /Appearance/i }).click();
  await page.getByRole('menuitemradio', { name: /Dark/i }).click();
  await page.keyboard.press('Escape');
  await expectCardIframeImagesLoaded(page, '.viewer-root iframe');
  await saveShot('web-card-viewer-dark');

  // Step forward to Card #2 and back to Card #1 -> 0 additional get_deck_media_urls calls (lookahead + cache hit!)
  const callsBeforeStepping = mediaCalls.length;
  await page.keyboard.press('ArrowRight');
  await expectCardIframeImagesLoaded(page, '.viewer-root iframe');
  await page.keyboard.press('ArrowLeft');
  await expectCardIframeImagesLoaded(page, '.viewer-root iframe');
  expect(mediaCalls.length, 'Stepping to neighbor & back must hit media cache with 0 extra network calls').toBe(callsBeforeStepping);

  // Switch back to light mode and close Card Viewer
  await page.getByRole('button', { name: /More options/i }).click();
  await page.getByRole('menuitem', { name: /Appearance/i }).click();
  await page.getByRole('menuitemradio', { name: /Light/i }).click();
  await page.keyboard.press('Escape');
  await page.locator('.viewer-root header button').first().click();

  // 3. Open Study Session -> renders active card + prefetched lookahead with 0 full-deck scans
  await page.goto(`/decks/${DECK_ID}/study`);
  await expect(page.locator('iframe.card-frame')).toBeVisible({ timeout: 20_000 });
  await expectCardIframeImagesLoaded(page, 'iframe.card-frame');
  await page.locator('button.show-answer').click();
  await expectCardIframeImagesLoaded(page, 'iframe.card-frame');
  await saveShot('web-study-light');

  // Toggle dark mode in Study via the real Study Appearance menu so the iframe also switches theme
  await page.locator('.study-menu button.more-btn').click();
  await page.locator('.menu-panel button').filter({ hasText: /Appearance/i }).click();
  await page.locator('.menu-panel button').filter({ hasText: /^Dark$/i }).click();
  await page.keyboard.press('Escape');
  await expectCardIframeImagesLoaded(page, 'iframe.card-frame');
  await saveShot('web-study-dark');

  // Rate Good -> advance to Card #2 and verify Card #2's image renders with 0 extra media API calls (lookahead hit!)
  const callsBeforeStudyFlip = mediaCalls.length;
  await page.getByRole('button', { name: /Good/i }).click();
  await expectCardIframeImagesLoaded(page, 'iframe.card-frame');
  expect(mediaCalls.length, 'Advancing to lookahead Study card must fire 0 extra get_deck_media_urls calls').toBe(callsBeforeStudyFlip);

  // Prove we NEVER downloaded any of the 2,745 unviewed deck media files!
  expect(mediaCalls.every((c) => Array.isArray(c.fileNames) && c.fileNames.length > 0)).toBe(true);
  expect(mediaCalls.length, 'Total get_deck_media_urls calls across entire session should be <= 2').toBeLessThanOrEqual(2);
  expect(downloadedFiles.some((f) => f.startsWith('unused_media_')), 'Must never download unviewed deck media').toBe(false);
});

test('pre-deploy fallback seamlessly loads media when server ignores fileNames (targeted=false)', async ({ page }) => {
  const { mediaCalls } = await setupMockedApp(page, { targetedServer: false });

  await page.goto(`/decks/${DECK_ID}/study`);
  await expect(page.locator('iframe.card-frame')).toBeVisible({ timeout: 20_000 });
  await expectCardIframeImagesLoaded(page);
  expect(mediaCalls.length, 'Fallback server must page until needed files arrive').toBeGreaterThanOrEqual(2);
  expect(mediaCalls[0].fileNames, 'Client still sends fileNames on first request').toBeTruthy();
});
