import { test, expect, type Page, type Route } from '@playwright/test';
import { parseFsrs6Config, scheduleFsrs6 } from '../src/study/fsrs6.js';

const FIREBASE_UID = 'fb-e2e-fsrs6-200';
const SUPABASE_UID = '00000000-0000-4000-8000-00000000f526';
const CREATED_DECK_ID = '00000000-0000-4000-8000-00000000d200';
const TOTAL_CARDS = 200;
const TARGET_UNIQUE_STUDIED = 100;
const EXTRA_LEARNING_REVIEWS = 10;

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

interface StoredCard {
  id: string;
  question: string;
  answer: string;
  note_fields: string[];
  position: number;
  subdeck_id: number;
  note_id: string;
  note_guid: string;
  note_model_id: string;
  template_index: number;
  has_image: boolean;
  has_audio: boolean;
  updated_at: string;
  state: string;
  ease_factor: number;
  interval_secs: number;
  review_count: number;
  lapse_count: number;
  interval_secs_before_lapse: number | null;
  due_date: string | null;
  last_reviewed: string | null;
  first_reviewed_at: string | null;
  last_answer_given: string | null;
  suspended: boolean;
  fsrs_stability: number | null;
  fsrs_difficulty: number | null;
  fsrs_step: number | null;
}

interface StoredReviewLog {
  cardId: string;
  ease: 'AGAIN' | 'HARD' | 'GOOD' | 'EASY';
  reviewedAt: string;
}

interface BackendState {
  deck: {
    id: string;
    firebase_id: string;
    name: string;
    topic: string;
    card_count: number;
    creator_id: string;
    content_mode_2: string;
    extra_config: Record<string, unknown>;
    decks: Record<string, unknown>;
    created_at: string;
    last_used_at: string;
  } | null;
  cards: StoredCard[];
  reviewLogs: StoredReviewLog[];
  settingsUpdates: Record<string, unknown>[];
}

async function setupStatefulFsrs6Backend(page: Page) {
  const store: BackendState = {
    deck: null,
    cards: [],
    reviewLogs: [],
    settingsUpdates: [],
  };

  const exp = Math.floor(Date.now() / 1000) + 3600;
  const firebaseIdToken = makeJwt({ sub: FIREBASE_UID, user_id: FIREBASE_UID, email: 'fsrs6-e2e@mopiq.test', exp });
  const supabaseAccessToken = makeJwt({
    sub: SUPABASE_UID,
    aud: 'authenticated',
    role: 'authenticated',
    email: 'fsrs6-e2e@mopiq.test',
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

  const deckWithStats = () => {
    if (!store.deck) return null;
    const seen = store.cards.filter((c) => c.review_count > 0).length;
    const newLimit = Number(store.deck.extra_config?.newCardsPerDay ?? 20);
    const newRemaining = Math.max(0, Math.min(store.cards.length - seen, newLimit - seen));
    const reviewDue = store.cards.filter((c) => c.state === 'LEARNING' || c.state === 'RELEARNING').length;
    return {
      ...store.deck,
      deck_id: store.deck.id,
      card_count: store.cards.length,
      stats_available: true,
      new_remaining_today: newRemaining,
      review_due_today: reviewDue,
      cards_for_today: newRemaining + reviewDue,
    };
  };

  await page.route('**/*identitytoolkit.googleapis.com/**', async (route) => {
    const url = route.request().url();
    if (url.includes('accounts:signInWithPassword')) {
      return fulfillJson(route, {
        kind: 'identitytoolkit#VerifyPasswordResponse',
        localId: FIREBASE_UID,
        email: 'fsrs6-e2e@mopiq.test',
        displayName: 'FSRS-6 E2E Tester',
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
          email: 'fsrs6-e2e@mopiq.test',
          displayName: 'FSRS-6 E2E Tester',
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
        email: 'fsrs6-e2e@mopiq.test',
        app_metadata: { firebase_uid: FIREBASE_UID },
        user_metadata: { firebase_uid: FIREBASE_UID, name: 'FSRS-6 E2E Tester' },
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
          email: 'fsrs6-e2e@mopiq.test',
          app_metadata: { firebase_uid: FIREBASE_UID },
          user_metadata: { firebase_uid: FIREBASE_UID },
        },
      });
    }

    if (path.endsWith('/functions/v1/free_study_quota')) {
      return fulfillJson(route, { unlimited: true, used: 0, limit: 30, remaining: null });
    }

    if (path.endsWith('/functions/v1/get_user_profile')) {
      return fulfillJson(route, {
        userId: SUPABASE_UID,
        firebaseId: FIREBASE_UID,
        email: 'fsrs6-e2e@mopiq.test',
        has_paid_access: true,
        profile: {
          user_id: SUPABASE_UID,
          name: 'FSRS-6 E2E Tester',
          onboarding_completed: true,
          is_premium: true,
          has_paid_access: true,
          last_daily_bonus_claimed: new Date().toISOString(),
        },
      });
    }

    if (path.endsWith('/functions/v1/import_cards_batch_v1')) {
      const body = req.postDataJSON() as {
        deckId: string;
        cards: Array<{
          cardId: string;
          noteId: string;
          noteGuid: string;
          fields: string[];
          question: string;
          answer: string;
          subdeckId: number;
          noteModelId: string;
          templateIndex: number;
          position: number;
          updatedAt: string;
        }>;
      };
      const results = (body.cards || []).map((c) => {
        store.cards.push({
          id: c.cardId,
          question: c.question,
          answer: c.answer,
          note_fields: c.fields || [c.question, c.answer],
          position: c.position,
          subdeck_id: c.subdeckId || 0,
          note_id: c.noteId,
          note_guid: c.noteGuid,
          note_model_id: c.noteModelId || '0',
          template_index: c.templateIndex || 0,
          has_image: false,
          has_audio: false,
          updated_at: c.updatedAt,
          state: 'NEW',
          ease_factor: 2500,
          interval_secs: 0,
          review_count: 0,
          lapse_count: 0,
          interval_secs_before_lapse: null,
          due_date: null,
          last_reviewed: null,
          first_reviewed_at: null,
          last_answer_given: null,
          suspended: false,
          fsrs_stability: null,
          fsrs_difficulty: null,
          fsrs_step: null,
        });
        return { status: 'ok', cardId: c.cardId };
      });
      if (store.deck) {
        store.deck.card_count = store.cards.length;
      }
      return fulfillJson(route, { results });
    }

    if (path.endsWith('/functions/v1/bulk_sync')) {
      const body = req.postDataJSON() as {
        operations?: Array<{ id: number; entity: string; operation: string; record_id: string; payload: string }>;
      };
      const results = (body.operations || []).map((op) => {
        const parsed = typeof op.payload === 'string' && op.payload ? JSON.parse(op.payload) : (op.payload || {});
        if (op.entity === 'deck' && op.operation === 'create') {
          const nowIso = new Date().toISOString();
          store.deck = {
            id: CREATED_DECK_ID,
            firebase_id: parsed.id || op.record_id,
            name: parsed.name || 'Imported deck',
            topic: parsed.topic || 'other',
            card_count: 0,
            creator_id: SUPABASE_UID,
            content_mode_2: 'postgres',
            extra_config: {},
            decks: parsed.decks || {},
            created_at: nowIso,
            last_used_at: nowIso,
          };
          return { id: op.id, status: 'ok', data: { deckId: CREATED_DECK_ID } };
        }
        if (op.entity === 'deck' && op.operation === 'update' && store.deck) {
          if (parsed.extra_config) {
            store.deck.extra_config = parsed.extra_config;
            store.settingsUpdates.push(parsed.extra_config);
          }
          if (typeof parsed.name === 'string' && parsed.name.trim()) {
            store.deck.name = parsed.name.trim();
          }
          if (typeof parsed.topic === 'string') {
            store.deck.topic = parsed.topic;
          }
          return { id: op.id, status: 'ok' };
        }
        if (op.entity === 'cardStatus' && op.operation === 'update') {
          const card = store.cards.find((c) => c.id === parsed.cardId || c.id === op.record_id);
          if (card) {
            card.state = parsed.state;
            card.ease_factor = parsed.easeFactor;
            card.interval_secs = parsed.intervalSecs;
            card.lapse_count = parsed.lapseCount ?? card.lapse_count;
            card.due_date = parsed.dueDate;
            card.last_reviewed = parsed.lastReviewedAt;
            if (parsed.firstReviewedAt && !card.first_reviewed_at) {
              card.first_reviewed_at = parsed.firstReviewedAt;
            }
            card.last_answer_given = parsed.lastAnswerGiven;
            card.review_count += 1;
            card.fsrs_stability = typeof parsed.fsrsStability === 'number' ? parsed.fsrsStability : null;
            card.fsrs_difficulty = typeof parsed.fsrsDifficulty === 'number' ? parsed.fsrsDifficulty : null;
            card.fsrs_step = parsed.fsrsStep ?? null;
          }
          return { id: op.id, status: 'ok' };
        }
        if (op.entity === 'reviewLog' && op.operation === 'create') {
          store.reviewLogs.push({
            cardId: parsed.cardId,
            ease: parsed.ease,
            reviewedAt: parsed.reviewedAt,
          });
          return { id: op.id, status: 'ok' };
        }
        return { id: op.id, status: 'ok' };
      });
      return fulfillJson(route, { ok: true, results });
    }

    if (path.endsWith('/rest/v1/rpc/get_user_deck_list_with_meta')) {
      const row = deckWithStats();
      return fulfillJson(route, row ? [row] : []);
    }

    if (path.endsWith('/rest/v1/rpc/get_user_deck')) {
      const row = deckWithStats();
      return fulfillJson(route, row ? [row] : []);
    }

    if (path.endsWith('/rest/v1/rpc/get_deck_study_bundle_v2')) {
      const rows = store.cards.map((c) => {
        if (c.review_count === 0) {
          return {
            id: c.id,
            question: c.question,
            answer: c.answer,
            note_fields: c.note_fields,
            position: c.position,
            has_image: false,
            has_audio: false,
            template_index: c.template_index,
            subdeck_id: c.subdeck_id,
            note_id: c.note_id,
            note_guid: c.note_guid,
            note_model_id: c.note_model_id,
            note_tags: [],
            updated_at: c.updated_at,
            ease_factor: null,
            state: null,
            review_count: null,
          };
        }
        return {
          ...c,
          note_tags: [],
        };
      });
      return fulfillJson(route, rows);
    }

    if (path.endsWith('/rest/v1/rpc/browse_deck_cards_v2')) {
      const params = (req.postDataJSON() || {}) as {
        p_query?: string;
        p_status?: string | null;
        p_sort?: string;
        p_ascending?: boolean;
        p_limit?: number;
        p_offset?: number;
      };
      const sort = params.p_sort || 'lastModified';
      const ascending = Boolean(params.p_ascending);
      const limit = Number(params.p_limit) || 60;
      const offset = Number(params.p_offset) || 0;
      const queryText = (params.p_query || '').trim().toLowerCase();

      const isStudied = (c: StoredCard) => c.review_count > 0 || c.state !== 'NEW';
      const filtered = store.cards.filter((c) => {
        if (queryText && !`${c.question} ${c.answer}`.toLowerCase().includes(queryText)) return false;
        if (params.p_status === 'new' && isStudied(c)) return false;
        if (params.p_status === 'studied' && !isStudied(c)) return false;
        return true;
      });

      const sorted = [...filtered].sort((a, b) => {
        if (sort === 'byPosition') {
          return a.position - b.position || a.id.localeCompare(b.id);
        }
        if (sort === 'reviewDate') {
          const sa = isStudied(a);
          const sb = isStudied(b);
          if (sa !== sb) return sa ? -1 : 1;
          const da = a.due_date ? Date.parse(a.due_date) : null;
          const db = b.due_date ? Date.parse(b.due_date) : null;
          if (da === null || db === null) {
            if (da === db) return a.id.localeCompare(b.id);
            return da === null ? 1 : -1;
          }
          if (da !== db) return ascending ? da - db : db - da;
          return a.id.localeCompare(b.id);
        }
        const ua = Date.parse(a.updated_at || '') || 0;
        const ub = Date.parse(b.updated_at || '') || 0;
        if (ua !== ub) return ascending ? ua - ub : ub - ua;
        return a.id.localeCompare(b.id);
      });

      const pageRows = sorted.slice(offset, offset + limit).map((c) => ({
        ...c,
        total_count: sorted.length,
      }));
      return fulfillJson(route, pageRows);
    }

    if (path.endsWith('/rest/v1/rpc/get_deck_answer_histogram')) {
      const counts = { AGAIN: 0, HARD: 0, GOOD: 0, EASY: 0 };
      for (const log of store.reviewLogs) counts[log.ease] += 1;
      return fulfillJson(route, [{
        again_count: counts.AGAIN,
        hard_count: counts.HARD,
        good_count: counts.GOOD,
        easy_count: counts.EASY,
        total: store.reviewLogs.length,
      }]);
    }

    if (path.endsWith('/rest/v1/rpc/get_deck_progress_counts')) {
      const seen = store.cards.filter((c) => c.review_count > 0).length;
      return fulfillJson(route, [{ seen, studied_today: store.reviewLogs.length }]);
    }

    if (path.endsWith('/rest/v1/rpc/get_user_deck_today_stats')) {
      const row = deckWithStats();
      return fulfillJson(route, [{
        new_remaining_today: row?.new_remaining_today ?? 0,
        review_due_today: row?.review_due_today ?? 0,
        cards_for_today: row?.cards_for_today ?? 0,
      }]);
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
  await page.locator('input[type="email"]').fill('fsrs6-e2e@mopiq.test');
  await page.locator('input[type="password"]').fill('Password123!');
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/decks/, { timeout: 20_000 });

  return store;
}

test('FSRS-6 Web E2E: add 200-card deck, enable FSRS-6, study 100+ cards in UI, audit all 200 time slots', async ({ page }) => {
  test.setTimeout(180_000);
  const store = await setupStatefulFsrs6Backend(page);

  // 1. Add a brand-new 200-card deck through the real UI (Add a deck -> AI & Import -> CSV / Spreadsheet)
  await page.getByRole('button', { name: /Add a deck/i }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 10_000 });
  await dialog.locator('button.option.magic').click();
  await dialog.locator('button.magic-row', { hasText: /CSV \/ Spreadsheet/i }).click();

  const tsvLines: string[] = [];
  for (let i = 1; i <= TOTAL_CARDS; i += 1) {
    const num = String(i).padStart(3, '0');
    tsvLines.push(`FSRS Card #${num}: Term ${num}\tDefinition for FSRS Card #${num}`);
  }
  await dialog.locator('textarea').fill(tsvLines.join('\n'));
  await expect(dialog.locator('.preview-count')).toContainText('200 cards found', { timeout: 10_000 });
  await dialog.locator('button.primary-btn').click();

  // Select topic tag and finish creating the 200-card deck
  await expect(dialog.getByRole('heading', { name: /Select a tag/i })).toBeVisible({ timeout: 10_000 });
  await dialog.getByRole('option', { name: 'Biology' }).click();
  await dialog.locator('button.primary-btn').click();

  await expect(page).toHaveURL(new RegExp(`/decks/${CREATED_DECK_ID}`), { timeout: 20_000 });
  await expect(page.getByRole('heading', { name: 'Imported deck' })).toBeVisible({ timeout: 15_000 });
  expect(store.cards).toHaveLength(TOTAL_CARDS);

  // 2. Open Deck Settings -> verify SM-2 General is default -> rename & activate FSRS-6 (Adaptive)
  await page.locator('button[aria-label="Settings"]').first().click();
  const settingsDialog = page.locator('.settings-root');
  await expect(settingsDialog).toBeVisible({ timeout: 10_000 });

  await settingsDialog.locator('input.name-input').fill('FSRS-6 200-Card Mastery');
  const presetTrigger = settingsDialog.locator('button.preset-card');
  await expect(presetTrigger).toContainText('General Spaced Repetition');
  await presetTrigger.click();

  const fsrsOption = settingsDialog.locator('label.preset-option', { hasText: 'FSRS-6 (Adaptive)' });
  await expect(fsrsOption).toBeVisible({ timeout: 10_000 });
  await fsrsOption.click();
  await expect(presetTrigger).toContainText('FSRS-6 (Adaptive)');

  // Set New cards per day = 100 and turn off checkpoints so 100+ cards flow continuously
  await settingsDialog.locator('input.daily-input').fill(String(TARGET_UNIQUE_STUDIED));
  const checkpointsSwitch = settingsDialog.locator('button[aria-labelledby="deck-settings-showCheckpoints"]');
  if ((await checkpointsSwitch.getAttribute('aria-checked')) === 'true') {
    await checkpointsSwitch.click();
  }
  await settingsDialog.locator('button.save-button').click();
  await expect(settingsDialog).toBeHidden({ timeout: 10_000 });

  expect(store.settingsUpdates.length).toBeGreaterThanOrEqual(1);
  const savedExtra = store.deck?.extra_config as Record<string, unknown>;
  expect(savedExtra.presetId).toBe(3);
  expect(savedExtra.scheduler).toBe('fsrs6');
  expect(savedExtra.newCardsPerDay).toBe(TARGET_UNIQUE_STUDIED);

  // 3. Start Normal Study session
  await page.getByRole('button', { name: /^Study$/i }).click();
  const studyModeDialog = page.getByRole('dialog');
  await expect(studyModeDialog).toBeVisible({ timeout: 10_000 });
  await studyModeDialog.locator('button.option-wrap', { hasText: /Study smarter/i }).click();

  await expect(page).toHaveURL(new RegExp(`/decks/${CREATED_DECK_ID}/study`), { timeout: 15_000 });
  const cardFrame = page.locator('iframe.card-frame');
  await expect(cardFrame).toBeVisible({ timeout: 15_000 });

  // 4. Study 100 distinct NEW cards + 10 returning LEARNING cards (110 total UI reviews)
  const seenCardNumbers = new Set<number>();
  let extraLearningCount = 0;
  let verifiedFirstCardFSRSPreviews = false;

  const totalReviewsToRun = TARGET_UNIQUE_STUDIED + EXTRA_LEARNING_REVIEWS;
  const showAnswerBtn = page.locator('button.show-answer');

  for (let reviewIdx = 0; reviewIdx < totalReviewsToRun; reviewIdx += 1) {
    await expect(showAnswerBtn).toBeVisible({ timeout: 15_000 });
    const srcdoc = (await cardFrame.getAttribute('srcdoc')) || '';
    const match = srcdoc.match(/FSRS Card #(\d{3})/);
    expect(match, `Expected FSRS Card #NNN in card frame at review ${reviewIdx}`).toBeTruthy();
    const cardNum = Number(match![1]);

    await showAnswerBtn.click();
    await expect(page.locator('.grades')).toBeVisible({ timeout: 10_000 });

    if (!verifiedFirstCardFSRSPreviews) {
      // Visually & programmatically assert FSRS-6 preview slots on a brand-new card:
      // AGAIN=1 min, HARD=5.5 min (5/6 min), GOOD=10 min, EASY=8 days (vs SM-2's 4 days!).
      const intervalTexts = await page.locator('.grades .grade-col .interval').allTextContents();
      expect(intervalTexts[0].trim()).toMatch(/^1\s*min/i);
      expect(intervalTexts[2].trim()).toMatch(/^10\s*min/i);
      expect(intervalTexts[3].trim()).toMatch(/^8\s*day/i);
      verifiedFirstCardFSRSPreviews = true;
    }

    let ratingClass: 'again' | 'hard' | 'good' | 'easy';
    if (!seenCardNumbers.has(cardNum)) {
      seenCardNumbers.add(cardNum);
      // Deterministic buckets across the 100 unique NEW cards:
      // 1..35 -> EASY (8d REVIEW), 36..60 -> GOOD (10m step 1), 61..80 -> HARD (5.5m step 0), 81..100 -> AGAIN (1m step 0)
      if (cardNum <= 35) ratingClass = 'easy';
      else if (cardNum <= 60) ratingClass = 'good';
      else if (cardNum <= 80) ratingClass = 'hard';
      else ratingClass = 'again';
    } else {
      // Returning LEARNING cards: 5 graduated via EASY (1d REVIEW), 5 advanced via GOOD (10m step 1)
      ratingClass = extraLearningCount < 5 ? 'easy' : 'good';
      extraLearningCount += 1;
    }

    await page.locator(`button.grade.${ratingClass}`).click();
  }

  expect(seenCardNumbers.size).toBe(TARGET_UNIQUE_STUDIED);
  expect(extraLearningCount).toBe(EXTRA_LEARNING_REVIEWS);

  // Close study session so reviewSync flushes every single review to the backend
  await page.locator('button.study-close').click();
  await expect(page).toHaveURL(new RegExp(`/decks/${CREATED_DECK_ID}$`), { timeout: 20_000 });
  await expect(page.locator('.hero .sub')).toContainText('100 of 200 cards studied', { timeout: 15_000 });

  // Wait until all 110 bulk_sync reviewLog operations are recorded
  await expect.poll(() => store.reviewLogs.length, { timeout: 15_000 }).toBe(totalReviewsToRun);

  // 5. Exhaustive verification of EVERY SINGLE ONE OF THE 200 CARDS against pure FSRS-6 reference replay
  const fsrsCfg = { isFsrs6: true, fsrsConfig: parseFsrs6Config(savedExtra, {}) };
  const logsByCard = new Map<string, StoredReviewLog[]>();
  for (const log of store.reviewLogs) {
    const arr = logsByCard.get(log.cardId) || [];
    arr.push(log);
    logsByCard.set(log.cardId, arr);
  }

  let studiedAudited = 0;
  let untouchedAudited = 0;
  const slotBuckets = new Map<string, number>();

  for (const card of store.cards) {
    const logs = logsByCard.get(card.id) || [];
    if (logs.length === 0) {
      // Unstudied card (#101..#200): MUST remain completely untouched NEW
      expect(card.state, `${card.question} untouched state`).toBe('NEW');
      expect(card.review_count, `${card.question} untouched review_count`).toBe(0);
      expect(card.due_date, `${card.question} untouched due_date`).toBeNull();
      expect(card.fsrs_stability, `${card.question} untouched stability`).toBeNull();
      expect(card.fsrs_difficulty, `${card.question} untouched difficulty`).toBeNull();
      expect(card.fsrs_step, `${card.question} untouched step`).toBeNull();
      expect(card.interval_secs, `${card.question} untouched interval_secs`).toBe(0);
      untouchedAudited += 1;
      continue;
    }

    // Independently replay this card's exact UI review history through pure FSRS-6 math
    let expected = {
      state: 'NEW',
      intervalSecs: 0,
      easeFactor: 2500,
      lapseCount: 0,
      reviewCount: 0,
      fsrsStability: null as number | null,
      fsrsDifficulty: null as number | null,
      fsrsStep: null as number | null,
      lastReviewedAt: null as string | null,
      dueDate: null as Date | null,
    };
    for (const log of logs) {
      expected = scheduleFsrs6(expected, log.ease, fsrsCfg, new Date(log.reviewedAt));
    }

    const lastReviewedMs = Date.parse(logs[logs.length - 1].reviewedAt);
    const actualDueMs = Date.parse(card.due_date || '');
    const expectedDueMs = lastReviewedMs + expected.intervalSecs * 1000;

    expect(card.state, `${card.question} state`).toBe(expected.state);
    expect(card.interval_secs, `${card.question} interval_secs`).toBe(expected.intervalSecs);
    expect(Math.abs(actualDueMs - expectedDueMs), `${card.question} due_date time slot drift`).toBeLessThanOrEqual(2000);
    expect(card.fsrs_step, `${card.question} fsrs_step`).toBe(expected.fsrsStep);
    expect(card.ease_factor, `${card.question} ease_factor`).toBe(expected.easeFactor);
    expect(card.lapse_count, `${card.question} lapse_count`).toBe(expected.lapseCount);
    expect(card.review_count, `${card.question} review_count`).toBe(logs.length);
    expect(Math.abs((card.fsrs_stability ?? -1) - (expected.fsrsStability ?? -2)), `${card.question} stability`).toBeLessThan(1e-5);
    expect(Math.abs((card.fsrs_difficulty ?? -1) - (expected.fsrsDifficulty ?? -2)), `${card.question} difficulty`).toBeLessThan(1e-5);

    const bucketKey = `${card.state}:${card.interval_secs}s`;
    slotBuckets.set(bucketKey, (slotBuckets.get(bucketKey) || 0) + 1);
    studiedAudited += 1;
  }

  expect(studiedAudited).toBe(TARGET_UNIQUE_STUDIED);
  expect(untouchedAudited).toBe(TOTAL_CARDS - TARGET_UNIQUE_STUDIED);
  expect(studiedAudited + untouchedAudited).toBe(TOTAL_CARDS);

  // Verify exact FSRS-6 time-slot placement distribution across all 100 studied cards:
  // - 35 cards in 8-day REVIEW slot (691200s)
  // - 5 cards in 1-day REVIEW slot (86400s, graduated from AGAIN -> EASY)
  // - 30 cards in 10-min LEARNING step-1 slot (600s: 25 direct GOOD + 5 AGAIN -> GOOD)
  // - 20 cards in 5.5-min LEARNING step-0 slot (330s: HARD)
  // - 10 cards in 1-min LEARNING step-0 slot (60s: remaining AGAIN)
  expect(slotBuckets.get('REVIEW:691200s')).toBe(35);
  expect(slotBuckets.get('REVIEW:86400s')).toBe(5);
  expect(slotBuckets.get('LEARNING:600s')).toBe(30);
  expect(slotBuckets.get('LEARNING:330s')).toBe(20);
  expect(slotBuckets.get('LEARNING:60s')).toBe(10);

  // 6. Browse Cards -> Filter & Sort -> Sort by Review Date (farthest future first) -> Scroll through due tiers
  const filtersBtn = page.locator('button.browse-filters');
  await filtersBtn.scrollIntoViewIfNeeded();
  await expect(filtersBtn).toBeVisible({ timeout: 10_000 });
  await filtersBtn.click();

  const filterDialog = page.locator('.browse-filter-dialog');
  await expect(filterDialog).toBeVisible({ timeout: 10_000 });
  await filterDialog.locator('select').selectOption('reviewDate');
  await page.waitForTimeout(400);
  await filterDialog.locator('button.filter-nav-action').click();
  await expect(filterDialog).toBeHidden({ timeout: 10_000 });

  // Top of browse list must show cards sent farthest into the future ("In 8 days")
  const firstRow = page.locator('.card-rows .card-row').first();
  await expect(firstRow.locator('.card-tag.inDays')).toContainText(/In 8 days/i, { timeout: 10_000 });

  // Load more pages so all 100 studied cards + untouched NEW cards (#101+) are rendered for scrolling
  const showMoreBtn = page.locator('button.show-more');
  for (let pageClick = 0; pageClick < 2; pageClick += 1) {
    if (await showMoreBtn.isVisible()) {
      await showMoreBtn.scrollIntoViewIfNeeded();
      await showMoreBtn.click();
      await expect.poll(() => page.locator('.card-rows .card-row').count(), { timeout: 10_000 })
        .toBeGreaterThanOrEqual(pageClick === 0 ? 80 : 120);
    }
  }

  // Verify sorted due-tag boundaries across the real rendered DOM
  const allRows = page.locator('.card-rows .card-row');
  await expect(allRows.nth(0).locator('.card-tag.inDays')).toContainText(/In 8 days/i);
  await expect(allRows.nth(34).locator('.card-tag.inDays')).toContainText(/In 8 days/i);
  await expect(allRows.nth(35).locator('.card-tag.tomorrow')).toContainText(/Tomorrow/i);
  await expect(allRows.nth(39).locator('.card-tag.tomorrow')).toContainText(/Tomorrow/i);
  await expect(allRows.nth(40).locator('.card-tag.today')).toContainText(/Today/i);
  await expect(allRows.nth(99).locator('.card-tag.today')).toContainText(/Today/i);
  await expect(allRows.nth(100).locator('.card-tag.inDays, .card-tag.tomorrow, .card-tag.today')).toHaveCount(0);

  // Smoothly scroll from the top ("In 8 days") down through "Tomorrow", "Today", and untouched NEW cards for the video
  const scrollMilestones = [0, 12, 26, 34, 38, 46, 65, 88, 102];
  for (const idx of scrollMilestones) {
    await allRows.nth(idx).scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
  }
});
