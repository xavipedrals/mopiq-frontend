import { createHash, randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';

const DEFAULT_SUPPORT_ENV_PATH = '/Users/xavierpedralscamprubi/iosProjects/mopiq/customScripts/mopiq_support_tools/.env';

const firebaseSource = readFileSync(new URL('../../src/firebaseInit.js', import.meta.url), 'utf8');
const supabaseSource = readFileSync(new URL('../../src/supabaseInit.js', import.meta.url), 'utf8');

function requiredMatch(source: string, pattern: RegExp): string {
  const value = source.match(pattern)?.[1];
  if (!value) throw new Error('Could not read public app configuration');
  return value;
}

export const FIREBASE_API_KEY = requiredMatch(firebaseSource, /apiKey:\s*["']([^"']+)/);
export const FIREBASE_PROJECT_ID = requiredMatch(firebaseSource, /projectId:\s*["']([^"']+)/);
export const SUPABASE_URL = requiredMatch(
  supabaseSource,
  /supabaseUrl\s*=\s*(?:[^'"\n]*\?\?\s*)?["']([^"']+)/,
).replace(/\/$/, '');
export const SUPABASE_ANON_KEY = requiredMatch(
  supabaseSource,
  /supabaseAnonKey\s*=\s*(?:[^'"\n]*\?\?\s*)?["']([^"']+)/,
);

export function loadEnvKey(keyName: string): string {
  if (process.env[keyName]?.trim()) return process.env[keyName]!.trim();
  const filePath = process.env[`${keyName}_FILE`]?.trim();
  if (filePath && existsSync(filePath)) return readFileSync(filePath, 'utf8').trim();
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

export function localAnkiStudyDay(now = new Date()): string {
  const d = new Date(now.getTime());
  if (d.getHours() < 4) d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export interface ProdDisposableUser {
  email: string;
  password: string;
  name: string;
  firebaseUid: string;
  firebaseIdToken: string;
  supabaseUid: string;
  supabaseToken: string;
  sbHeaders: Record<string, string>;
  deckIds: string[];
  cleanup: () => Promise<void>;
}

export async function createDisposableProdUser(options: {
  prefix: string;
  name?: string;
  requirePremium?: boolean;
  experience?: number;
  level?: number;
}): Promise<ProdDisposableUser> {
  const safePrefix = options.prefix.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  const email = `mopiq-e2e-${safePrefix}-${Date.now()}-${randomUUID().slice(0, 8)}@example.com`;
  const password = `Pw!${randomUUID()}a9`;
  const name = options.name || 'Mopiq Prod E2E';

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

  const sbHeaders: Record<string, string> = {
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
      experience: options.experience ?? 0,
      level: options.level ?? 1,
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

  const deckIds: string[] = [];
  const cleanup = async () => {
    for (const deckId of [...new Set(deckIds)]) {
      await fetch(`${SUPABASE_URL}/functions/v1/bulk_sync`, {
        method: 'POST',
        headers: sbHeaders,
        body: JSON.stringify({
          operations: [{ id: 1, entity: 'deck', operation: 'delete', deck_id: deckId, record_id: deckId, payload: '{}' }],
        }),
      }).catch(() => {});
    }
    await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${FIREBASE_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: fb.idToken }),
    }).catch(() => {});
    await fetch(`${SUPABASE_URL}/functions/v1/delete_current_user`, {
      method: 'DELETE',
      headers: sbHeaders,
    }).catch(() => {});
  };

  if (options.requirePremium) {
    const proxySecret = loadEnvKey('E2E_GRANT_TEST_PREMIUM_SECRET');
    if (!proxySecret) {
      await cleanup();
      throw new Error(
        'Missing E2E_GRANT_TEST_PREMIUM_SECRET / E2E_GRANT_TEST_PREMIUM_SECRET_FILE required for production Premium E2E',
      );
    }
    const grantRes = await fetch(`${SUPABASE_URL}/functions/v1/e2e_grant_test_premium_v1`, {
      method: 'POST',
      headers: { ...sbHeaders, 'x-e2e-grant-secret': proxySecret },
      body: JSON.stringify({}),
    });
    if (!grantRes.ok) {
      await cleanup();
      throw new Error(`e2e_grant_test_premium_v1 failed (${grantRes.status}): ${await grantRes.text()}`);
    }
    const deadline = Date.now() + 45_000;
    let paid = false;
    while (Date.now() < deadline) {
      const pRes = await fetch(`${SUPABASE_URL}/functions/v1/get_user_profile`, { method: 'GET', headers: sbHeaders });
      if (pRes.ok) {
        const data = (await pRes.json()) as { has_paid_access?: boolean };
        if (data.has_paid_access === true) {
          paid = true;
          break;
        }
      }
      await new Promise((r) => setTimeout(r, 1200));
    }
    if (!paid) {
      await cleanup();
      throw new Error('Timed out waiting for prod revenuecat_webhook -> has_paid_access=true');
    }
  }

  return {
    email,
    password,
    name,
    firebaseUid: fb.localId,
    firebaseIdToken: fb.idToken,
    supabaseUid: session.supabase_uid,
    supabaseToken: session.access_token,
    sbHeaders,
    deckIds,
    cleanup,
  };
}

export async function signInWebProd(page: Page, user: ProdDisposableUser, theme: 'light' | 'dark' = 'light') {
  await page.addInitScript(({ fbUid, sbUid, initTheme }) => {
    localStorage.setItem('mopiq-language', 'en');
    localStorage.setItem('mopiq-theme', initTheme);
    localStorage.setItem('mopiq-analytics-consent', 'denied');
    localStorage.setItem(`mopiq.studyTutorial.${fbUid}`, 'complete');
    localStorage.setItem(`mopiq.studyTutorial.${sbUid}`, 'complete');
  }, { fbUid: user.firebaseUid, sbUid: user.supabaseUid, initTheme: theme });

  await page.goto('/login');
  await page.locator('input[type="email"]').fill(user.email);
  await page.locator('input[type="password"]').fill(user.password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/decks/, { timeout: 30_000 });
}

export interface SeededCardInput {
  question: string;
  answer: string;
  hasImage?: boolean;
  hasAudio?: boolean;
  tags?: string[];
}

export async function seedPostgresDeckProd(
  user: ProdDisposableUser,
  options: {
    name: string;
    topic?: string;
    cards: SeededCardInput[];
    presetId?: number;
    newCardsPerDay?: number;
    showCheckpoints?: boolean;
  },
) {
  const now = Date.now();
  const rootId = Math.floor(now);
  const deckFirebaseId = `01${randomUUID().replace(/-/g, '').toUpperCase().slice(0, 24)}`;
  const nowIso = new Date(now).toISOString();

  const deckPayload = {
    id: deckFirebaseId,
    name: options.name,
    topic: options.topic || 'biology',
    decks: { [String(rootId)]: { id: rootId, name: options.name, desc: '', conf: 1 } },
    noteModels: {
      '777000001': {
        id: 777000001,
        name: 'ankiFlashcardsBrandedDefault',
        type: 0,
        did: rootId,
        css: 'div{line-height:1.5;font-size:14pt;}',
        req: [],
        flds: [
          { ord: 0, font: '', name: 'Question' },
          { ord: 1, font: '', name: 'Answer' },
        ],
        tmpls: [
          {
            ord: 0,
            name: 'ankiFlashcardsBrandedDefault',
            qfmt: '{{Question}}',
            afmt: '{{FrontSide}}\n<hr id=answer>\n{{Answer}}',
            bqfmt: '',
            bafmt: '',
          },
        ],
      },
    },
    cardCount: 0,
    createdAt: nowIso,
    contentMode: 'postgres',
    contentMode2: 'postgres',
    cardIdScheme: 'uuidv7',
  };

  const createRes = await fetch(`${SUPABASE_URL}/functions/v1/bulk_sync`, {
    method: 'POST',
    headers: user.sbHeaders,
    body: JSON.stringify({
      operations: [
        { id: 1, entity: 'deck', operation: 'create', record_id: deckFirebaseId, payload: JSON.stringify(deckPayload) },
      ],
    }),
  });
  const createBody = (await createRes.json()) as { results?: Array<{ data?: { deckId?: string } }> };
  const deckId = createBody.results?.[0]?.data?.deckId;
  if (!createRes.ok || !deckId) throw new Error(`deck.create failed: ${JSON.stringify(createBody)}`);
  user.deckIds.push(deckId);

  const createdCards = options.cards.map((c, idx) => {
    const cardId = randomUUID();
    const noteId = randomUUID();
    return {
      cardId,
      noteId,
      noteGuid: noteId,
      fields: [c.question, c.answer],
      subdeckId: rootId,
      question: c.question,
      answer: c.answer,
      hasImage: Boolean(c.hasImage),
      hasAudio: Boolean(c.hasAudio),
      tags: c.tags || [],
      updatedAt: nowIso,
      noteModelId: '777000001',
      templateIndex: 0,
      position: idx + 1,
    };
  });

  const BATCH_SIZE = 250;
  for (let offset = 0; offset < createdCards.length; offset += BATCH_SIZE) {
    const chunk = createdCards.slice(offset, offset + BATCH_SIZE);
    const seedRes = await fetch(`${SUPABASE_URL}/functions/v1/import_cards_batch_v1`, {
      method: 'POST',
      headers: user.sbHeaders,
      body: JSON.stringify({ deckId, cards: chunk }),
    });
    if (!seedRes.ok) {
      throw new Error(`import_cards_batch_v1 @${offset} failed (${seedRes.status}): ${await seedRes.text()}`);
    }
  }

  if (options.presetId != null || options.newCardsPerDay != null || options.showCheckpoints != null) {
    const settingsRes = await fetch(`${SUPABASE_URL}/functions/v1/update_deck_version_settings_fireabse`, {
      method: 'POST',
      headers: user.sbHeaders,
      body: JSON.stringify({
        firebaseDeckId: deckFirebaseId,
        topic: options.topic || 'biology',
        preset: options.presetId ?? 0,
        newCardsPerDay: options.newCardsPerDay ?? 40,
        updateNewCardsPerDay: options.newCardsPerDay != null,
        showCheckpoints: options.showCheckpoints ?? false,
        autoplayAudio: false,
        displayNewCardsInOrder: true,
        fixTextContrast: true,
        cardFont: 'default',
      }),
    });
    if (!settingsRes.ok) {
      throw new Error(`update_deck_version_settings_fireabse failed (${settingsRes.status}): ${await settingsRes.text()}`);
    }
  }

  return { deckId, deckFirebaseId, rootId, cards: createdCards };
}

export interface StudyBundleRow {
  id: string;
  position: number;
  question: string;
  answer: string;
  state: string;
  interval_secs: number;
  ease_factor: number;
  lapse_count: number;
  review_count: number;
  due_date: string | null;
  last_reviewed: string | null;
  last_answer_given: string | null;
  suspended: boolean;
  fsrs_stability: number | null;
  fsrs_difficulty: number | null;
  fsrs_step: number | null;
}

export async function fetchStudyBundleV2Prod(sbHeaders: Record<string, string>, deckId: string): Promise<StudyBundleRow[]> {
  const all: StudyBundleRow[] = [];
  let cursorPos: number | null = null;
  let cursorId: string | null = null;
  for (;;) {
    const params: Record<string, unknown> = { p_deck_id: deckId, p_limit: 500 };
    if (cursorPos !== null && cursorId !== null) {
      params.p_cursor_position = cursorPos;
      params.p_cursor_id = cursorId;
    }
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_deck_study_bundle_v2`, {
      method: 'POST',
      headers: sbHeaders,
      body: JSON.stringify(params),
    });
    if (!res.ok) throw new Error(`get_deck_study_bundle_v2 failed (${res.status}): ${await res.text()}`);
    const page = (await res.json()) as StudyBundleRow[];
    all.push(...page);
    if (page.length < 500) break;
    const last = page[page.length - 1];
    cursorPos = last.position;
    cursorId = last.id;
  }
  return all;
}

export async function fetchUserDeckProd(sbHeaders: Record<string, string>, deckId: string) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_user_deck`, {
    method: 'POST',
    headers: sbHeaders,
    body: JSON.stringify({ p_deck_id: deckId }),
  });
  if (!res.ok) throw new Error(`get_user_deck failed (${res.status}): ${await res.text()}`);
  const rows = (await res.json()) as Array<Record<string, unknown>>;
  return rows[0] || null;
}

export async function upsertCardStateViaBulkSyncProd(
  sbHeaders: Record<string, string>,
  payload: {
    deckId: string;
    cardId: string;
    state: 'NEW' | 'LEARNING' | 'REVIEW' | 'RELEARNING';
    intervalSecs: number;
    easeFactor: number;
    lapseCount: number;
    lastAnswerGiven: 'AGAIN' | 'HARD' | 'GOOD' | 'EASY';
    dueDate: string;
    lastReviewedAt: string;
    updatedAt?: string;
    firstReviewedAt?: string;
    fsrsStability?: number;
    fsrsDifficulty?: number;
    fsrsStep?: number | null;
  },
) {
  const opPayload: Record<string, unknown> = {
    deckId: payload.deckId,
    cardId: payload.cardId,
    ankiDay: localAnkiStudyDay(),
    dueDate: payload.dueDate,
    lastReviewedAt: payload.lastReviewedAt,
    updatedAt: payload.updatedAt || new Date().toISOString(),
    firstReviewedAt: payload.firstReviewedAt || payload.lastReviewedAt,
    lastAnswerGiven: payload.lastAnswerGiven,
    easeFactor: payload.easeFactor,
    intervalSecs: payload.intervalSecs,
    state: payload.state,
    lapseCount: payload.lapseCount,
  };
  if (payload.fsrsStability !== undefined) opPayload.fsrsStability = payload.fsrsStability;
  if (payload.fsrsDifficulty !== undefined) opPayload.fsrsDifficulty = payload.fsrsDifficulty;
  if (payload.fsrsStep !== undefined) opPayload.fsrsStep = payload.fsrsStep;

  const res = await fetch(`${SUPABASE_URL}/functions/v1/bulk_sync`, {
    method: 'POST',
    headers: sbHeaders,
    body: JSON.stringify({
      operations: [
        {
          id: 1,
          entity: 'cardStatus',
          operation: 'update',
          deck_id: payload.deckId,
          record_id: payload.cardId,
          payload: JSON.stringify(opPayload),
        },
      ],
    }),
  });
  const body = (await res.json()) as { results?: Array<{ ok?: boolean; error?: string; data?: Record<string, unknown> }> };
  if (!res.ok || body.results?.[0]?.ok === false) {
    throw new Error(`bulk_sync cardStatus failed (${res.status}): ${JSON.stringify(body)}`);
  }
  return body;
}

export async function uploadDeckMediaProd(
  sbHeaders: Record<string, string>,
  params: { deckId: string; cardId: string; fileName: string; contentType: string; buffer: Buffer },
) {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/upload_deck_media`, {
    method: 'POST',
    headers: sbHeaders,
    body: JSON.stringify({
      deckVersionId: params.deckId,
      cardId: params.cardId,
      fileName: params.fileName,
      contentType: params.contentType,
      data: params.buffer.toString('base64'),
    }),
  });
  if (!res.ok) {
    throw new Error(`upload_deck_media (${params.fileName}) failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}

export function optimizedWebPFileName(fileName: string): string {
  const hex = createHash('sha256').update(fileName, 'utf8').digest('hex');
  return `${hex.slice(0, 32)}.webp`;
}

export async function uploadOptimizedWebPProd(
  user: ProdDisposableUser,
  params: { deckId: string; fileName: string; webpBuffer: Buffer },
) {
  const optFile = optimizedWebPFileName(params.fileName);
  const storagePath = `${user.supabaseUid.toLowerCase()}/decks/${params.deckId.toLowerCase()}/optimized/${optFile}`;
  const uploadRes = await fetch(`${SUPABASE_URL}/storage/v1/object/deck-media/${storagePath}`, {
    method: 'POST',
    headers: {
      Authorization: user.sbHeaders.Authorization,
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'image/webp',
      'x-upsert': 'true',
    },
    body: new Uint8Array(params.webpBuffer),
  });
  if (!uploadRes.ok) {
    throw new Error(`Optimized WebP storage upload failed (${uploadRes.status}): ${await uploadRes.text()}`);
  }

  const rpcRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/set_deck_media_optimized_for_caller`, {
    method: 'POST',
    headers: user.sbHeaders,
    body: JSON.stringify({
      p_deck_version_id: params.deckId,
      p_file_name: params.fileName,
      p_optimized_storage_path: storagePath,
      p_status: 'done',
    }),
  });
  if (!rpcRes.ok) {
    throw new Error(`set_deck_media_optimized_for_caller failed (${rpcRes.status}): ${await rpcRes.text()}`);
  }
  return { storagePath, updatedCount: await rpcRes.json() };
}

export async function markDeckMediaSkippedProd(
  sbHeaders: Record<string, string>,
  params: { deckId: string; fileName: string },
) {
  const rpcRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/set_deck_media_optimized_for_caller`, {
    method: 'POST',
    headers: sbHeaders,
    body: JSON.stringify({
      p_deck_version_id: params.deckId,
      p_file_name: params.fileName,
      p_optimized_storage_path: null,
      p_status: 'skipped',
    }),
  });
  if (!rpcRes.ok) {
    throw new Error(`set_deck_media_optimized_for_caller(skipped) failed (${rpcRes.status}): ${await rpcRes.text()}`);
  }
  return rpcRes.json();
}
