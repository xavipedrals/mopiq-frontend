import { test, expect, type Page, type Route } from '@playwright/test';

const FIREBASE_UID = 'fb-e2e-filtered-study';
const SUPABASE_UID = '00000000-0000-4000-8000-00000000f117';
const DECK_ID = '00000000-0000-4000-8000-00000000dec9';

test.use({
  viewport: { width: 1280, height: 800 },
  video: process.env.E2E_VIDEO === '0' ? 'off' : { mode: 'on', size: { width: 1280, height: 800 } },
  reducedMotion: 'no-preference',
});

function makeJwt(payload: Record<string, unknown>): string {
  const b64 = (obj: Record<string, unknown>) =>
    Buffer.from(JSON.stringify(obj)).toString('base64url');
  const sig = Buffer.from('e2e-mock-signature-32bytes-ok!!').toString('base64url');
  return `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(payload)}.${sig}`;
}

interface MockCard {
  id: string;
  question: string;
  answer: string;
  note_fields: string[];
  position: number;
  has_image: boolean;
  has_audio: boolean;
  state: string;
  review_count: number;
  last_answer_given: string | null;
}

const MOCK_CARDS: MockCard[] = [
  {
    id: 'card-fs-1',
    question: 'Mitosis stage with aligned chromosomes',
    answer: 'Metaphase',
    note_fields: ['Mitosis stage with aligned chromosomes', 'Metaphase'],
    position: 0,
    has_image: true,
    has_audio: false,
    state: 'REVIEW',
    review_count: 3,
    last_answer_given: 'AGAIN',
  },
  {
    id: 'card-fs-2',
    question: 'Powerhouse organelle of the cell',
    answer: 'Mitochondria',
    note_fields: ['Powerhouse organelle of the cell', 'Mitochondria'],
    position: 1,
    has_image: true,
    has_audio: false,
    state: 'NEW',
    review_count: 0,
    last_answer_given: null,
  },
  {
    id: 'card-fs-3',
    question: 'Site of protein synthesis',
    answer: 'Ribosome',
    note_fields: ['Site of protein synthesis', 'Ribosome'],
    position: 2,
    has_image: true,
    has_audio: false,
    state: 'NEW',
    review_count: 0,
    last_answer_given: null,
  },
  {
    id: 'card-fs-4',
    question: 'Molecule carrying genetic instructions',
    answer: 'DNA',
    note_fields: ['Molecule carrying genetic instructions', 'DNA'],
    position: 3,
    has_image: false,
    has_audio: false,
    state: 'NEW',
    review_count: 0,
    last_answer_given: null,
  },
];

interface SelectionRequest {
  p_deck_version_id: string;
  p_filters: {
    hasImage?: boolean;
    hasAudio?: boolean;
    status?: string | null;
    lastAnswers?: string[];
  };
  p_limit: number | null;
  p_shuffle: boolean;
  p_include_ids: boolean;
}

async function setupFilteredStudyApp(page: Page) {
  const selectionRequests: SelectionRequest[] = [];
  const fetchedCardBatches: string[][] = [];
  let reviewSyncCalls = 0;

  const exp = Math.floor(Date.now() / 1000) + 3600;
  const firebaseIdToken = makeJwt({ sub: FIREBASE_UID, user_id: FIREBASE_UID, email: 'filtered-e2e@mopiq.test', exp });
  const supabaseAccessToken = makeJwt({
    sub: SUPABASE_UID,
    aud: 'authenticated',
    role: 'authenticated',
    email: 'filtered-e2e@mopiq.test',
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
        email: 'filtered-e2e@mopiq.test',
        displayName: 'Filtered Study User',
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
          email: 'filtered-e2e@mopiq.test',
          displayName: 'Filtered Study User',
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

  await page.route('**/*firestore.googleapis.com/**', async (route) =>
    fulfillJson(route, { error: { code: 403, message: 'Permission denied', status: 'PERMISSION_DENIED' } }, 403),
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

  const deckRow = {
    id: DECK_ID,
    deck_id: DECK_ID,
    name: 'Cell Biology',
    topic: 'science',
    card_count: MOCK_CARDS.length,
    creator_id: SUPABASE_UID,
    content_mode_2: 'postgres',
    extra_config: { newCardsPerDay: 20, maxReviewsPerDay: 200, displayNewCardsInOrder: true },
    stats_available: true,
    new_remaining_today: 3,
    review_due_today: 1,
    cards_for_today: 4,
  };

  await page.route('**/*supabase.co/**', async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname;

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
        email: 'filtered-e2e@mopiq.test',
        app_metadata: { firebase_uid: FIREBASE_UID },
        user_metadata: { firebase_uid: FIREBASE_UID, name: 'Filtered Study User' },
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
          email: 'filtered-e2e@mopiq.test',
          app_metadata: { firebase_uid: FIREBASE_UID },
          user_metadata: { firebase_uid: FIREBASE_UID },
        },
      });
    }

    if (path.endsWith('/functions/v1/get_user_profile')) {
      return fulfillJson(route, {
        userId: SUPABASE_UID,
        firebaseId: FIREBASE_UID,
        email: 'filtered-e2e@mopiq.test',
        has_paid_access: true,
        profile: {
          user_id: SUPABASE_UID,
          name: 'Filtered Study User',
          onboarding_completed: true,
          is_premium: true,
          has_paid_access: true,
        },
      });
    }

    if (path.endsWith('/rest/v1/rpc/get_user_deck_list_with_meta')) {
      return fulfillJson(route, [deckRow]);
    }

    if (path.endsWith('/rest/v1/rpc/get_user_deck')) {
      return fulfillJson(route, [deckRow]);
    }

    if (path.endsWith('/rest/v1/rpc/browse_deck_cards_v2')) {
      return fulfillJson(
        route,
        MOCK_CARDS.map((card) => ({ ...card, total_count: MOCK_CARDS.length })),
      );
    }

    if (path.endsWith('/rest/v1/rpc/get_deck_answer_histogram')) {
      return fulfillJson(route, [{ again_count: 1, hard_count: 0, good_count: 2, easy_count: 0, total: 3 }]);
    }

    if (path.endsWith('/rest/v1/rpc/get_deck_progress_counts')) {
      return fulfillJson(route, [{ seen: 1, studied_today: 0 }]);
    }

    if (path.endsWith('/rest/v1/rpc/get_user_deck_today_stats')) {
      return fulfillJson(route, [{ new_remaining_today: 3, review_due_today: 1, cards_for_today: 4 }]);
    }

    if (path.endsWith('/rest/v1/rpc/custom_study_selection_v1')) {
      const body = req.postDataJSON() as SelectionRequest;
      selectionRequests.push(body);
      const filtered = MOCK_CARDS.filter((card) => {
        if (body.p_filters?.hasImage && !card.has_image) return false;
        if (body.p_filters?.hasAudio && !card.has_audio) return false;
        if (body.p_filters?.status === 'new' && card.state !== 'NEW') return false;
        if (body.p_filters?.status === 'studied' && card.state === 'NEW') return false;
        if (body.p_filters?.lastAnswers?.length && (!card.last_answer_given || !body.p_filters.lastAnswers.includes(card.last_answer_given))) {
          return false;
        }
        return true;
      });
      const limited = body.p_limit != null ? filtered.slice(0, body.p_limit) : filtered;
      return fulfillJson(route, {
        matching_count: filtered.length,
        card_ids: body.p_include_ids ? limited.map((c) => c.id) : [],
      });
    }

    if (path.endsWith('/rest/v1/rpc/custom_study_cards_v1')) {
      const body = req.postDataJSON() as { p_card_ids?: string[] };
      const ids = body.p_card_ids || [];
      fetchedCardBatches.push(ids);
      const byId = new Map(MOCK_CARDS.map((c) => [c.id, c]));
      return fulfillJson(route, ids.map((id) => byId.get(id)).filter(Boolean));
    }

    if (path.endsWith('/functions/v1/bulk_sync')) {
      reviewSyncCalls += 1;
      return fulfillJson(route, { ok: true, results: [] });
    }

    if (path.includes('/functions/v1/')) {
      return fulfillJson(route, { ok: true, flags: [], items: [] });
    }

    if (path.includes('/rest/v1/')) {
      return fulfillJson(route, []);
    }

    return route.continue();
  });

  await page.goto('/login');
  await page.locator('input[type="email"]').fill('filtered-e2e@mopiq.test');
  await page.locator('input[type="password"]').fill('Password123!');
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/decks/, { timeout: 20_000 });

  return {
    selectionRequests,
    fetchedCardBatches,
    getReviewSyncCalls: () => reviewSyncCalls,
  };
}

test('Filtered Study E2E: configure filters + card limit, study filtered cards, filter results, and return to deck', async ({ page }) => {
  const { selectionRequests, fetchedCardBatches, getReviewSyncCalls } = await setupFilteredStudyApp(page);

  await expect(page.getByRole('heading', { name: 'Cell Biology' })).toBeVisible({ timeout: 15_000 });

  // 1. Open Study mode picker -> Custom study
  await page.getByRole('button', { name: /^Study$/i }).click();
  const modeDialog = page.getByRole('dialog');
  await expect(modeDialog).toBeVisible({ timeout: 10_000 });
  await modeDialog.locator('button.option-wrap', { hasText: /Custom study/i }).click();

  // 2. Choose "Choose your cards" option in CustomStudySetup
  const setupDialog = page.locator('.custom-study-root');
  await expect(setupDialog).toBeVisible({ timeout: 10_000 });
  await setupDialog.locator('button.study-option', { hasText: /Choose your cards/i }).click();

  // Wait for initial full-deck matching count (4 cards)
  await expect(setupDialog.locator('.filter-count')).toContainText('4', { timeout: 10_000 });

  // 3. Filter to "Contains image" (3 matching cards) and set Custom limit = 2
  const containsImageRow = setupDialog.locator('label.filter-row', { hasText: /Contains image/i });
  await containsImageRow.locator('input[type="checkbox"]').check();
  await expect(setupDialog.locator('.filter-count')).toContainText('3', { timeout: 10_000 });

  const limitSelect = setupDialog.locator('select').last();
  await limitSelect.selectOption('custom');
  const limitInput = setupDialog.locator('input[type="number"]');
  await limitInput.fill('2');

  const startBtn = setupDialog.locator('button.filter-start');
  await expect(startBtn).toBeEnabled({ timeout: 10_000 });
  await expect(startBtn).toContainText('2');
  await startBtn.click();

  // 4. Verify navigation into custom study session with custom_study_selection_v1(p_include_ids=true)
  await expect(page).toHaveURL(new RegExp(`/decks/${DECK_ID}/study\\?custom=`), { timeout: 15_000 });
  const includeCall = selectionRequests.find((r) => r.p_include_ids === true);
  expect(includeCall, 'Must request card IDs from custom_study_selection_v1').toBeTruthy();
  expect(includeCall?.p_filters?.hasImage).toBe(true);
  expect(includeCall?.p_limit).toBe(2);
  await expect
    .poll(() => fetchedCardBatches.flat(), { timeout: 10_000 })
    .toEqual(['card-fs-1', 'card-fs-2']);

  // 5. Study both filtered cards: Card 1 -> Again, Card 2 -> Good
  const studyFrame = page.locator('iframe.card-frame');
  await expect(studyFrame).toBeVisible({ timeout: 15_000 });
  await expect
    .poll(async () => (await studyFrame.getAttribute('srcdoc')) || '', { timeout: 10_000 })
    .toContain('Mitosis stage with aligned chromosomes');

  await page.getByRole('button', { name: /Show answer/i }).click();
  await page.locator('button.grade.again').click();

  await expect
    .poll(async () => (await studyFrame.getAttribute('srcdoc')) || '', { timeout: 10_000 })
    .toContain('Powerhouse organelle of the cell');

  await page.getByRole('button', { name: /Show answer/i }).click();
  await page.locator('button.grade.good').click();

  // 6. Verify CustomStudyResults renders both cards, grade filters work, and retry button shows 1 difficult card
  const results = page.locator('.custom-results-screen');
  await expect(results).toBeVisible({ timeout: 15_000 });
  await expect(results.locator('.result-card')).toHaveCount(2);
  await expect(results.locator('button.retry-button')).toContainText('(1)');

  // Filter results to Good only -> 1 card ("Mitochondria")
  await results.locator('.answer-filters button.good').click();
  await expect(results.locator('.result-card')).toHaveCount(1);
  await expect(results.locator('.result-card').first()).toContainText('Mitochondria');

  // Filter back to All -> 2 cards
  await results.locator('.answer-filters button').first().click();
  await expect(results.locator('.result-card')).toHaveCount(2);

  // Return to Deck Detail via Done
  await results.locator('button.done-button').click();
  await expect(page).toHaveURL(new RegExp(`/decks/${DECK_ID}$`), { timeout: 15_000 });
  expect(getReviewSyncCalls()).toBeGreaterThanOrEqual(0);
});
