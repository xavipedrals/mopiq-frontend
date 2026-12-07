import crypto from 'node:crypto';
import { test, expect, type Page, type Route } from '@playwright/test';

const FIREBASE_UID = 'fb-e2e-webp-user';
const SUPABASE_UID = '00000000-0000-4000-8000-00000000e2e2';
const DECK_ID = '00000000-0000-4000-8000-00000000dec2';

// Real minimal valid 1x1 PNG & 1x1 WebP images that Chromium decodes with naturalWidth === 1.
const VALID_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6V8AAAAASUVORK5CYII=',
  'base64',
);
const VALID_WEBP = Buffer.from(
  'UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=',
  'base64',
);

function optimizedWebPFileName(fileName: string): string {
  const hex = crypto.createHash('sha256').update(fileName, 'utf8').digest('hex');
  return `${hex.slice(0, 32)}.webp`;
}

function makeJwt(payload: Record<string, unknown>): string {
  const b64 = (obj: Record<string, unknown>) =>
    Buffer.from(JSON.stringify(obj)).toString('base64url');
  const sig = Buffer.from('e2e-mock-signature-32bytes-ok!!').toString('base64url');
  return `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(payload)}.${sig}`;
}

interface ImageFetchRecord {
  path: string;
  contentType: string;
  bytes: number;
}

const CARD_ROWS = [
  {
    id: 'card-webp-1',
    position: 1,
    question: '<div>Inspect this anatomy diagram:<br><img src="diagram.png"></div>',
    answer: '<div>Small icon stays PNG:<br><img src="tiny.png"></div>',
    note_fields: [
      '<div>Inspect this anatomy diagram:<br><img src="diagram.png"></div>',
      '<div>Small icon stays PNG:<br><img src="tiny.png"></div>',
    ],
    has_image: true,
    has_audio: false,
    template_index: 0,
    subdeck_id: 0,
    note_id: 'note-webp-1',
    note_guid: 'guid-webp-1',
    note_model_id: '0',
    note_tags: ['e2e'],
    state: 'NEW',
    review_count: 0,
    due_date: null,
    updated_at: '2026-12-07T10:00:00Z',
    total_count: 1,
  },
];

async function expectStudyIframeImagesLoaded(page: Page) {
  const frame = page.frameLocator('iframe.card-frame').first();
  await expect
    .poll(
      async () => {
        const imgs = frame.locator('img');
        const count = await imgs.count();
        if (count === 0) return false;
        for (let i = 0; i < count; i += 1) {
          const ok = await imgs.nth(i).evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
          if (!ok) return false;
        }
        return true;
      },
      { timeout: 15_000 },
    )
    .toBe(true);
}

test('Web transparently consumes optimized WebP via deck_version_media without rewriting HTML or encoding', async ({
  page,
}) => {
  let mobileOptimized = false;
  const imageFetches: ImageFetchRecord[] = [];
  const mediaUrlCalls: number[] = [];
  let unexpectedOptimizationWrites = 0;

  const diagramOptFile = optimizedWebPFileName('diagram.png');
  const diagramOrigPath = `${SUPABASE_UID}/decks/${DECK_ID}/diagram.png`;
  const diagramOptPath = `${SUPABASE_UID}/decks/${DECK_ID}/optimized/${diagramOptFile}`;
  const tinyOrigPath = `${SUPABASE_UID}/decks/${DECK_ID}/tiny.png`;

  const now = Math.floor(Date.now() / 1000);
  const firebaseIdToken = makeJwt({
    aud: 'anki-e894e',
    iss: 'https://securetoken.google.com/anki-e894e',
    sub: FIREBASE_UID,
    user_id: FIREBASE_UID,
    email: 'webp-e2e@mopiq.test',
    iat: now - 60,
    exp: now + 3600,
  });
  const supabaseAccessToken = makeJwt({
    aud: 'authenticated',
    role: 'authenticated',
    sub: SUPABASE_UID,
    email: 'webp-e2e@mopiq.test',
    iat: now - 60,
    exp: now + 3600,
  });

  await page.addInitScript(
    ({ fbUid, sbUid }) => {
      localStorage.setItem('mopiq-language', 'en');
      localStorage.setItem('mopiq-theme', 'light');
      localStorage.setItem('mopiq-analytics-consent', 'denied');
      localStorage.setItem(`mopiq.studyTutorial.${fbUid}`, 'complete');
      localStorage.setItem(`mopiq.studyTutorial.${sbUid}`, 'complete');
    },
    { fbUid: FIREBASE_UID, sbUid: SUPABASE_UID },
  );

  const fulfillJson = (route: Route, body: unknown, status = 200) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
      body: JSON.stringify(body),
    });

  await page.route('**/*identitytoolkit.googleapis.com/**', async (route) => {
    const url = route.request().url();
    if (url.includes('accounts:signInWithPassword')) {
      return fulfillJson(route, {
        kind: 'identitytoolkit#VerifyPasswordResponse',
        localId: FIREBASE_UID,
        email: 'webp-e2e@mopiq.test',
        displayName: 'WebP E2E',
        idToken: firebaseIdToken,
        registered: true,
        refreshToken: 'e2e-fb-refresh',
        expiresIn: '3600',
      });
    }
    return fulfillJson(route, {
      users: [{ localId: FIREBASE_UID, email: 'webp-e2e@mopiq.test', displayName: 'WebP E2E' }],
    });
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

    // Web must NEVER upload to deck-media Storage or call set_deck_media_optimized_for_caller
    if (
      (req.method() === 'POST' && path.startsWith('/storage/v1/object/deck-media/')) ||
      path.includes('set_deck_media_optimized_for_caller') ||
      path.includes('upload_optimized_deck_media')
    ) {
      unexpectedOptimizationWrites += 1;
      return fulfillJson(route, { error: 'Web must not upload optimized WebP' }, 403);
    }

    if (path.startsWith('/auth/v1/user')) {
      return fulfillJson(route, {
        id: SUPABASE_UID,
        aud: 'authenticated',
        role: 'authenticated',
        email: 'webp-e2e@mopiq.test',
        app_metadata: { firebase_uid: FIREBASE_UID },
        user_metadata: { firebase_uid: FIREBASE_UID, name: 'WebP E2E' },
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
          email: 'webp-e2e@mopiq.test',
        },
      });
    }

    if (path.startsWith('/storage/v1/object/sign/deck-media/')) {
      const isWebP = path.endsWith('.webp');
      const body = isWebP ? VALID_WEBP : VALID_PNG;
      const contentType = isWebP ? 'image/webp' : 'image/png';
      imageFetches.push({ path, contentType, bytes: body.length });
      return route.fulfill({
        status: 200,
        contentType,
        headers: { 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=3600' },
        body,
      });
    }

    if (path.endsWith('/functions/v1/get_user_profile')) {
      return fulfillJson(route, {
        userId: SUPABASE_UID,
        profile: {
          user_id: SUPABASE_UID,
          name: 'WebP E2E',
          onboarding_completed: true,
          is_premium: true,
          has_paid_access: true,
        },
      });
    }

    if (path.endsWith('/functions/v1/get_deck_media_urls')) {
      const body = req.postDataJSON() || {};
      const requested: string[] = Array.isArray(body.fileNames)
        ? body.fileNames
        : ['diagram.png', 'tiny.png'];
      mediaUrlCalls.push(requested.length);
      const origin = `${url.protocol}//${url.host}`;
      const pathByFile: Record<string, string> = {
        'diagram.png': mobileOptimized ? diagramOptPath : diagramOrigPath,
        'tiny.png': tinyOrigPath,
      };
      const files = requested
        .filter((name) => pathByFile[name])
        .map((fileName) => ({
          fileName,
          url: `${origin}/storage/v1/object/sign/deck-media/${pathByFile[fileName]}?token=${mobileOptimized ? 'opt' : 'orig'}`,
        }));
      return fulfillJson(route, { files, nextCursor: null, targeted: Array.isArray(body.fileNames) });
    }

    if (path.includes('/functions/v1/')) {
      return fulfillJson(route, { ok: true, flags: [], items: [] });
    }

    if (path.endsWith('/rest/v1/rpc/get_user_deck_list_with_meta')) {
      return fulfillJson(route, [
        {
          deck_id: DECK_ID,
          name: 'WebP E2E Deck',
          topic: 'medicine',
          card_count: 1,
          creator_id: SUPABASE_UID,
          content_mode_2: 'postgres',
          extra_config: { newCardsPerDay: 50, maxReviewsPerDay: 200, displayNewCardsInOrder: true },
          stats_available: true,
          new_remaining_today: 1,
          review_due_today: 0,
          cards_for_today: 1,
        },
      ]);
    }

    if (path.endsWith('/rest/v1/rpc/get_user_deck')) {
      return fulfillJson(route, [
        {
          id: DECK_ID,
          name: 'WebP E2E Deck',
          topic: 'medicine',
          card_count: 1,
          creator_id: SUPABASE_UID,
          content_mode_2: 'postgres',
          extra_config: { newCardsPerDay: 50, maxReviewsPerDay: 200, displayNewCardsInOrder: true },
        },
      ]);
    }

    if (path.endsWith('/rest/v1/rpc/browse_deck_cards_v2') || path.endsWith('/rest/v1/rpc/get_deck_study_bundle')) {
      return fulfillJson(route, CARD_ROWS);
    }

    if (path.endsWith('/rest/v1/rpc/get_deck_progress_counts')) {
      return fulfillJson(route, [{ new_count: 1, learning_count: 0, review_count: 0, mastered_count: 0 }]);
    }

    if (path.endsWith('/rest/v1/rpc/get_user_deck_today_stats')) {
      return fulfillJson(route, [{ studied_today: 0, study_time_seconds: 0, due_today: 1 }]);
    }

    if (path.endsWith('/rest/v1/rpc/get_user_deck_study_time_summary')) {
      return fulfillJson(route, [{ total_seconds: 0, days_studied: 0 }]);
    }

    if (path.includes('/rest/v1/')) {
      return fulfillJson(route, []);
    }

    return route.continue();
  });

  // Sign in via real Login UI
  await page.goto('/login');
  await page.locator('input[type="email"]').fill('webp-e2e@mopiq.test');
  await page.locator('input[type="password"]').fill('Password123!');
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/decks/, { timeout: 20_000 });

  // Phase 1: Before mobile WebP optimization -> serves original PNGs
  await page.goto(`/decks/${DECK_ID}/study`);
  await expect(page.locator('iframe.card-frame')).toBeVisible({ timeout: 20_000 });
  await expectStudyIframeImagesLoaded(page);
  await page.locator('button.show-answer').click();
  await expectStudyIframeImagesLoaded(page);

  expect(imageFetches.some((f) => f.path.endsWith(`/${diagramOrigPath}`) && f.contentType === 'image/png')).toBe(true);
  expect(imageFetches.some((f) => f.path.endsWith(`/${tinyOrigPath}`) && f.contentType === 'image/png')).toBe(true);
  expect(imageFetches.some((f) => f.contentType === 'image/webp')).toBe(false);
  const phase1MediaCalls = mediaUrlCalls.length;

  // Phase 2: Mobile uploads WebP & updates deck_version_media.optimized_storage_path.
  // Card HTML is untouched (<img src="diagram.png">). Reloading Study seamlessly consumes WebP!
  mobileOptimized = true;
  imageFetches.length = 0;
  mediaUrlCalls.length = 0;

  await page.reload();
  await expect(page.locator('iframe.card-frame')).toBeVisible({ timeout: 20_000 });
  await expectStudyIframeImagesLoaded(page);
  await page.locator('button.show-answer').click();
  await expectStudyIframeImagesLoaded(page);

  const webpFetch = imageFetches.find((f) => f.path.endsWith(`/${diagramOptPath}`));
  const tinyFetch = imageFetches.find((f) => f.path.endsWith(`/${tinyOrigPath}`));
  expect(webpFetch, 'diagram.png must transparently resolve to optimized WebP signed URL').toBeTruthy();
  expect(webpFetch!.contentType).toBe('image/webp');
  expect(webpFetch!.bytes).toBeLessThan(VALID_PNG.length);
  expect(tinyFetch, 'skipped tiny.png must stay on original PNG').toBeTruthy();
  expect(tinyFetch!.contentType).toBe('image/png');
  expect(mediaUrlCalls.length, 'WebP consumption must require zero extra media URL requests').toBeLessThanOrEqual(
    phase1MediaCalls,
  );
  expect(unexpectedOptimizationWrites, 'Web must never encode or upload WebP').toBe(0);
});
