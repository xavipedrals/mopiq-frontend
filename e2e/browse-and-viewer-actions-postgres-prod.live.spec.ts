import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';

const firebaseSource = readFileSync(new URL('../src/firebaseInit.js', import.meta.url), 'utf8');
const supabaseSource = readFileSync(new URL('../src/supabaseInit.js', import.meta.url), 'utf8');
function requiredMatch(source: string, pattern: RegExp): string {
  const value = source.match(pattern)?.[1];
  if (!value) throw new Error('Could not read public app configuration');
  return value;
}
const FIREBASE_API_KEY = requiredMatch(firebaseSource, /apiKey:\s*["']([^"']+)/);
const FIREBASE_PROJECT_ID = requiredMatch(firebaseSource, /projectId:\s*["']([^"']+)/);
const SUPABASE_URL = requiredMatch(supabaseSource, /supabaseUrl\s*=\s*(?:[^'"\n]*\?\?\s*)?["']([^"']+)/).replace(/\/$/, '');
const SUPABASE_ANON_KEY = requiredMatch(supabaseSource, /supabaseAnonKey\s*=\s*(?:[^'"\n]*\?\?\s*)?["']([^"']+)/);

function normalizeFieldText(raw: string | null | undefined): string {
  return String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface DisposableUser {
  email: string;
  password: string;
  firebaseUid: string;
  firebaseIdToken: string;
  supabaseUid: string;
  sbHeaders: Record<string, string>;
}

async function createDisposableProdUser(prefix: string, name: string): Promise<DisposableUser> {
  const email = `mopiq-e2e-${prefix}-${Date.now()}-${randomUUID().slice(0, 8)}@example.com`;
  const password = `Pw!${randomUUID()}a9`;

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
  if (!syncRes.ok && syncRes.status !== 409) {
    throw new Error(`profile-sync failed (${syncRes.status}): ${await syncRes.text()}`);
  }

  return {
    email,
    password,
    firebaseUid: fb.localId,
    firebaseIdToken: fb.idToken,
    supabaseUid: session.supabase_uid,
    sbHeaders,
  };
}

async function cleanupDisposableUser(user: DisposableUser, deckIds: string[]) {
  for (const deckId of deckIds) {
    if (!deckId) continue;
    await fetch(`${SUPABASE_URL}/functions/v1/bulk_sync`, {
      method: 'POST',
      headers: user.sbHeaders,
      body: JSON.stringify({
        operations: [{ id: 1, entity: 'deck', operation: 'delete', deck_id: deckId, record_id: deckId, payload: '{}' }],
      }),
    }).catch(() => {});
  }
  await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${FIREBASE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken: user.firebaseIdToken }),
  }).catch(() => {});
  await fetch(`${SUPABASE_URL}/functions/v1/delete_current_user`, {
    method: 'DELETE',
    headers: user.sbHeaders,
  }).catch(() => {});
}

async function createPostgresDeck(sbHeaders: Record<string, string>, name: string, subdeckNames: string[] = []) {
  const now = Date.now();
  const rootId = Math.floor(now);
  const deckFirebaseId = `01${randomUUID().replace(/-/g, '').toUpperCase().slice(0, 24)}`;
  const decks: Record<string, { id: number; name: string; desc: string; conf: number }> = {
    [String(rootId)]: { id: rootId, name, desc: '', conf: 1 },
  };
  const subdeckIds: Record<string, number> = {};
  subdeckNames.forEach((subName, idx) => {
    const sid = rootId + idx + 1;
    decks[String(sid)] = { id: sid, name: `${name}::${subName}`, desc: '', conf: 1 };
    subdeckIds[subName] = sid;
  });

  const deckPayload = {
    id: deckFirebaseId,
    name,
    topic: 'other',
    decks,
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
    createdAt: new Date(now).toISOString(),
    contentMode: 'postgres',
    contentMode2: 'postgres',
    cardIdScheme: 'uuidv7',
  };

  const createRes = await fetch(`${SUPABASE_URL}/functions/v1/bulk_sync`, {
    method: 'POST',
    headers: sbHeaders,
    body: JSON.stringify({
      operations: [{ id: 1, entity: 'deck', operation: 'create', record_id: deckFirebaseId, payload: JSON.stringify(deckPayload) }],
    }),
  });
  const createBody = (await createRes.json()) as { results?: Array<{ data?: { deckId?: string } }> };
  const deckId = createBody.results?.[0]?.data?.deckId;
  if (!createRes.ok || !deckId) throw new Error(`deck.create (${name}) failed: ${JSON.stringify(createBody)}`);
  return { deckId, rootId, subdeckIds };
}

async function seedCardsBulk(
  sbHeaders: Record<string, string>,
  deckId: string,
  cards: Array<{ front: string; back: string; subdeckId: number }>,
) {
  const seededIds: Record<string, string> = {};
  const chunkSize = 20;
  for (let start = 0; start < cards.length; start += chunkSize) {
    const chunk = cards.slice(start, start + chunkSize);
    const operations = chunk.map((card, idx) => {
      const cardId = randomUUID();
      const noteId = randomUUID();
      seededIds[card.front] = cardId;
      return {
        id: start + idx + 1,
        entity: 'card',
        operation: 'create',
        deck_id: deckId,
        record_id: cardId,
        payload: JSON.stringify({
          deckId,
          cardId,
          noteId,
          noteGuid: noteId,
          fields: [card.front, card.back],
          subdeckId: card.subdeckId,
          question: card.front,
          answer: card.back,
          hasImage: false,
          hasAudio: false,
          tags: [],
          updatedAt: new Date().toISOString(),
          noteModelId: '777000001',
          templateIndex: 0,
          position: start + idx + 1,
          mutationId: randomUUID(),
          mutationScope: 'both',
        }),
      };
    });
    const res = await fetch(`${SUPABASE_URL}/functions/v1/bulk_sync`, {
      method: 'POST',
      headers: sbHeaders,
      body: JSON.stringify({ operations }),
    });
    const body = (await res.json()) as { results?: Array<{ status?: string }> };
    if (!res.ok || body.results?.some((r) => r.status !== 'ok')) {
      throw new Error(`seedCardsBulk failed: ${JSON.stringify(body)}`);
    }
  }
  return seededIds;
}

async function fetchDeckCardCount(sbHeaders: Record<string, string>, deckId: string): Promise<number | undefined> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_user_deck`, {
    method: 'POST',
    headers: sbHeaders,
    body: JSON.stringify({ p_deck_id: deckId }),
  });
  expect(res.ok, `get_user_deck failed (${res.status})`).toBe(true);
  const rows = (await res.json()) as Array<{ card_count?: number }>;
  return rows[0]?.card_count;
}

interface StaticCardRow {
  id: string;
  question?: string;
  answer?: string;
  note_fields?: string[];
  subdeck_id?: number | string;
  deleted_at?: string | null;
}

async function fetchCardsStatic(sbHeaders: Record<string, string>, deckId: string): Promise<StaticCardRow[]> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/cards_static?deck_version_id=eq.${encodeURIComponent(deckId)}&select=id,question,answer,note_fields,subdeck_id,deleted_at&limit=500`,
    { method: 'GET', headers: sbHeaders },
  );
  expect(res.ok, `cards_static failed (${res.status})`).toBe(true);
  return (await res.json()) as StaticCardRow[];
}

interface PersonalStudyRow {
  kind: string;
  deck_id: string;
  card_id: string;
  flag_id: string;
  deleted?: boolean;
}

async function fetchPersonalStudyAll(sbHeaders: Record<string, string>, supabaseUserId: string): Promise<PersonalStudyRow[]> {
  const all: PersonalStudyRow[] = [];
  let offset = 0;
  while (true) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_personal_study_v1`, {
      method: 'POST',
      headers: sbHeaders,
      body: JSON.stringify({ p_offset: offset, p_expected_user_id: supabaseUserId }),
    });
    expect(res.ok, `get_personal_study_v1 failed (${res.status})`).toBe(true);
    const page = (await res.json()) as PersonalStudyRow[];
    if (!Array.isArray(page) || page.length === 0) break;
    all.push(...page);
    if (page.length < 500) break;
    offset += page.length;
  }
  return all;
}

async function initEnglishPageAndSignIn(page: Page, user: DisposableUser) {
  await page.addInitScript(({ fbUid, sbUid }) => {
    localStorage.setItem('mopiq-language', 'en');
    localStorage.setItem('mopiq-theme', 'light');
    localStorage.setItem('mopiq-analytics-consent', 'denied');
    localStorage.setItem(`mopiq.studyTutorial.${fbUid}`, 'complete');
    localStorage.setItem(`mopiq.studyTutorial.${sbUid}`, 'complete');
  }, { fbUid: user.firebaseUid, sbUid: user.supabaseUid });

  await page.goto('/login');
  await page.locator('input[type="email"]').fill(user.email);
  await page.locator('input[type="password"]').fill(user.password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/decks/, { timeout: 30_000 });
}

async function searchBrowse(page: Page, query: string, expectedHeadingCount: number) {
  const input = page.locator('.browse-search input[type="search"]');
  await expect(input).toBeEnabled({ timeout: 15_000 });
  await input.fill(query);
  await expect(page.locator('.cards-head h2')).toHaveText(`All cards (${expectedHeadingCount})`, { timeout: 25_000 });
}

async function enterSelectionAndSelectAll(page: Page, expectedSelected: number) {
  const firstRowMenu = page.locator('.card-row:not(.skeleton-row) .menu-btn').first();
  await expect(firstRowMenu).toBeVisible({ timeout: 15_000 });
  await firstRowMenu.click();
  const selectMenuItem = page.locator('.menu-panel[role="menu"] [role="menuitem"]', { hasText: /^Select$/ });
  await expect(selectMenuItem).toBeVisible({ timeout: 10_000 });
  await selectMenuItem.click();

  const toolbar = page.locator('.selection-bar[role="toolbar"]');
  await expect(toolbar).toBeVisible({ timeout: 10_000 });
  const selectAllBtn = toolbar.getByRole('button', { name: 'Select All' });
  if (await selectAllBtn.isEnabled()) {
    await selectAllBtn.click();
  }
  await expect(toolbar).toHaveAttribute('aria-label', `${expectedSelected} selected`, { timeout: 25_000 });
}

test.describe.configure({ mode: 'serial' });
test.setTimeout(360_000);

test('Prod Postgres Browse Bulk Actions (>= 20 cards): flags, move subdeck, copy, reverse, move deck, delete (Web)', async ({ page }) => {
  test.skip(
    process.env.E2E_BROWSE_VIEWER_PROD !== '1' && process.env.E2E_RELEASE_PROD !== '1',
    'Production Postgres Browse bulk actions E2E only; run with E2E_BROWSE_VIEWER_PROD=1.',
  );

  const SOURCE_DECK = 'Browse Bulk Source Web QA';
  const TARGET_DECK = 'Browse Bulk Target Web QA';
  const SUB_ALPHA = 'Subdeck Alpha';
  const SUB_BETA = 'Subdeck Beta';

  const user = await createDisposableProdUser('bulk-web', 'Browse Bulk Web');
  const deckIds: string[] = [];

  try {
    const source = await createPostgresDeck(user.sbHeaders, SOURCE_DECK, [SUB_ALPHA, SUB_BETA]);
    deckIds.push(source.deckId);
    const target = await createPostgresDeck(user.sbHeaders, TARGET_DECK, []);
    deckIds.push(target.deckId);

    const alphaId = source.subdeckIds[SUB_ALPHA];
    const betaId = source.subdeckIds[SUB_BETA];

    const seedCards: Array<{ front: string; back: string; subdeckId: number }> = [];
    for (let i = 1; i <= 20; i += 1) {
      const n = String(i).padStart(2, '0');
      seedCards.push({ front: `ALPHA-${n} Front`, back: `ANS-${n} Back`, subdeckId: alphaId });
    }
    for (let i = 1; i <= 20; i += 1) {
      const n = String(i).padStart(2, '0');
      seedCards.push({ front: `XMOVE-${n} Front`, back: `XANS-${n} Back`, subdeckId: alphaId });
    }
    for (let i = 1; i <= 20; i += 1) {
      const n = String(i).padStart(2, '0');
      seedCards.push({ front: `ZDEL-${n} Front`, back: `ZANS-${n} Back`, subdeckId: alphaId });
    }
    const seededIds = await seedCardsBulk(user.sbHeaders, source.deckId, seedCards);

    await test.step('1. Sign in and open Source Deck', async () => {
      await initEnglishPageAndSignIn(page, user);
      await page.goto(`/decks/${source.deckId}`);
      await expect(page.getByRole('heading', { name: SOURCE_DECK })).toBeVisible({ timeout: 20_000 });
      await expect(page.locator('.cards-head h2')).toHaveText('All cards (60)', { timeout: 20_000 });
    });

    await test.step('2. Add 2 flags to 20 selected cards (ALPHA-*)', async () => {
      await searchBrowse(page, 'ALPHA-', 20);
      await enterSelectionAndSelectAll(page, 20);

      const toolbar = page.locator('.selection-bar[role="toolbar"]');
      await toolbar.getByRole('button', { name: 'Card flags' }).click();
      const flagsMenu = page.locator('.selection-menu[role="menu"]');
      await expect(flagsMenu).toBeVisible({ timeout: 10_000 });

      for (const flagName of ['Important', 'Difficult']) {
        const item = flagsMenu.locator('[role="menuitemcheckbox"]', { hasText: flagName });
        await expect(item).toBeVisible({ timeout: 10_000 });
        await item.click();
        await expect(item).toHaveAttribute('aria-checked', 'true', { timeout: 15_000 });
      }
      await page.locator('.selection-backdrop').click({ force: true });
      await expect(flagsMenu).toBeHidden({ timeout: 10_000 });
      await page.locator('.browse-cancel').click();
      await expect(toolbar).toBeHidden({ timeout: 10_000 });
    });

    await test.step('3. Move 20 selected cards (ALPHA-*) to Subdeck Beta', async () => {
      await enterSelectionAndSelectAll(page, 20);
      const toolbar = page.locator('.selection-bar[role="toolbar"]');
      await toolbar.getByRole('button', { name: 'Card actions' }).click();
      await page.locator('.selection-menu [role="menuitem"]', { hasText: 'Move within deck' }).click();

      const sheet = page.locator('.sheet-root[role="dialog"]');
      await expect(sheet).toBeVisible({ timeout: 10_000 });
      await sheet.locator('.row', { hasText: SUB_BETA }).click();
      await sheet.getByRole('button', { name: 'Move card' }).click();
      await expect(sheet).toBeHidden({ timeout: 30_000 });
      await expect(toolbar).toBeHidden({ timeout: 15_000 });
    });

    await test.step('4. Copy (Clone) 20 selected cards (ALPHA-*)', async () => {
      await enterSelectionAndSelectAll(page, 20);
      const toolbar = page.locator('.selection-bar[role="toolbar"]');
      await toolbar.getByRole('button', { name: 'Card actions' }).click();
      await page.locator('.selection-menu [role="menuitem"]', { hasText: 'Clone' }).click();
      await expect(toolbar).toBeHidden({ timeout: 60_000 });
      await expect(page.locator('.cards-head h2')).toHaveText('All cards (40)', { timeout: 30_000 });
    });

    await test.step('5. Reverse (Invert) 20 selected copied cards (copy ALPHA-*)', async () => {
      await searchBrowse(page, 'copy ALPHA-', 20);
      await enterSelectionAndSelectAll(page, 20);
      const toolbar = page.locator('.selection-bar[role="toolbar"]');
      await toolbar.getByRole('button', { name: 'Card actions' }).click();
      await page.locator('.selection-menu [role="menuitem"]', { hasText: 'Reverse' }).click();

      const confirmDialog = page.locator('[role="alertdialog"], [role="dialog"]').last();
      await confirmDialog.getByRole('button', { name: 'Create' }).click();
      await expect(toolbar).toBeHidden({ timeout: 60_000 });
      await expect(page.locator('.cards-head h2')).toHaveText('All cards (40)', { timeout: 30_000 });
    });

    await test.step('6. Move 20 selected cards (XMOVE-*) to Target Deck', async () => {
      await searchBrowse(page, 'XMOVE-', 20);
      await enterSelectionAndSelectAll(page, 20);
      const toolbar = page.locator('.selection-bar[role="toolbar"]');
      await toolbar.getByRole('button', { name: 'Card actions' }).click();
      await page.locator('.selection-menu [role="menuitem"]', { hasText: 'Move to another deck' }).click();

      const sheet = page.locator('.sheet-root[role="dialog"]');
      await expect(sheet).toBeVisible({ timeout: 15_000 });
      await sheet.locator('.row', { hasText: TARGET_DECK }).click();
      await expect(toolbar).toBeHidden({ timeout: 90_000 });
      await expect(page.locator('.cards-head h2')).toHaveText('All cards (0)', { timeout: 30_000 });
    });

    await test.step('7. Bulk delete 20 selected cards (ZDEL-*)', async () => {
      await searchBrowse(page, 'ZDEL-', 20);
      await enterSelectionAndSelectAll(page, 20);
      const toolbar = page.locator('.selection-bar[role="toolbar"]');
      await toolbar.getByRole('button', { name: 'Delete card' }).click();

      const confirmDialog = page.locator('[role="alertdialog"], [role="dialog"]').last();
      await confirmDialog.getByRole('button', { name: 'Delete card' }).click();
      await expect(toolbar).toBeHidden({ timeout: 60_000 });
      await expect(page.locator('.cards-head h2')).toHaveText('All cards (0)', { timeout: 30_000 });
    });

    await test.step('8. Reload Source & Target Decks and verify in UI + prod Postgres', async () => {
      await page.goto(`/decks/${source.deckId}`);
      await expect(page.locator('.cards-head h2')).toHaveText('All cards (60)', { timeout: 25_000 });
      await searchBrowse(page, 'ALPHA-01', 3);

      await page.goto(`/decks/${target.deckId}`);
      await expect(page.locator('.cards-head h2')).toHaveText('All cards (20)', { timeout: 25_000 });
      await searchBrowse(page, 'XMOVE-01', 1);

      expect(await fetchDeckCardCount(user.sbHeaders, source.deckId)).toBe(60);
      expect(await fetchDeckCardCount(user.sbHeaders, target.deckId)).toBe(20);

      const sourceRows = await fetchCardsStatic(user.sbHeaders, source.deckId);
      const sourceActive = sourceRows.filter((r) => !r.deleted_at);
      expect(sourceActive.length).toBe(60);

      const sourceMap = new Map<string, { id: string; a: string; subdeckId: number }>();
      for (const row of sourceActive) {
        sourceMap.set(normalizeFieldText(row.note_fields?.[0] || row.question), {
          id: row.id,
          a: normalizeFieldText(row.note_fields?.[1] || row.answer),
          subdeckId: Number(row.subdeck_id),
        });
      }

      for (let i = 1; i <= 20; i += 1) {
        const n = String(i).padStart(2, '0');
        const orig = sourceMap.get(`ALPHA-${n} Front`);
        expect(orig, `Missing ALPHA-${n}`).toBeTruthy();
        expect(orig?.subdeckId).toBe(betaId);

        const copy = sourceMap.get(`copy ALPHA-${n} Front`);
        expect(copy, `Missing copy ALPHA-${n}`).toBeTruthy();
        expect(copy?.a).toBe(`ANS-${n} Back`);
        expect(copy?.subdeckId).toBe(betaId);

        const rev = sourceMap.get(`ANS-${n} Back`);
        expect(rev, `Missing reversed ANS-${n}`).toBeTruthy();
        expect(rev?.a).toBe(`copy ALPHA-${n} Front`);
        expect(rev?.subdeckId).toBe(betaId);

        expect(sourceRows.find((r) => r.id === seededIds[`XMOVE-${n} Front`])?.deleted_at).toBeTruthy();
        expect(sourceRows.find((r) => r.id === seededIds[`ZDEL-${n} Front`])?.deleted_at).toBeTruthy();
      }

      const targetRows = await fetchCardsStatic(user.sbHeaders, target.deckId);
      const targetActive = targetRows.filter((r) => !r.deleted_at);
      expect(targetActive.length).toBe(20);
      const targetFronts = new Set(targetActive.map((r) => normalizeFieldText(r.note_fields?.[0] || r.question)));
      for (let i = 1; i <= 20; i += 1) {
        const n = String(i).padStart(2, '0');
        expect(targetFronts.has(`XMOVE-${n} Front`)).toBe(true);
      }

      const personal = await fetchPersonalStudyAll(user.sbHeaders, user.supabaseUid);
      const activeAssignments = personal.filter((r) => r.kind === 'assignment' && !r.deleted && r.deck_id === source.deckId);
      for (let i = 1; i <= 20; i += 1) {
        const n = String(i).padStart(2, '0');
        const cid = seededIds[`ALPHA-${n} Front`];
        const cardFlags = new Set(activeAssignments.filter((r) => r.card_id === cid).map((r) => r.flag_id));
        expect(cardFlags.has('starter-important')).toBe(true);
        expect(cardFlags.has('starter-wording')).toBe(true);
      }
    });
  } finally {
    await cleanupDisposableUser(user, deckIds);
  }
});

test('Prod Postgres Card Viewer Single-Card Actions: multi-flag, move subdeck, move deck, delete (Web)', async ({ page }) => {
  test.skip(
    process.env.E2E_BROWSE_VIEWER_PROD !== '1' && process.env.E2E_RELEASE_PROD !== '1',
    'Production Postgres Card Viewer actions E2E only; run with E2E_BROWSE_VIEWER_PROD=1.',
  );

  const SOURCE_DECK = 'Viewer Single Source Web QA';
  const TARGET_DECK = 'Viewer Single Target Web QA';
  const SUB_ALPHA = 'Subdeck Alpha';
  const SUB_BETA = 'Subdeck Beta';

  const user = await createDisposableProdUser('viewer-web', 'Card Viewer Web');
  const deckIds: string[] = [];

  try {
    const source = await createPostgresDeck(user.sbHeaders, SOURCE_DECK, [SUB_ALPHA, SUB_BETA]);
    deckIds.push(source.deckId);
    const target = await createPostgresDeck(user.sbHeaders, TARGET_DECK, []);
    deckIds.push(target.deckId);

    const alphaId = source.subdeckIds[SUB_ALPHA];
    const betaId = source.subdeckIds[SUB_BETA];

    const seededSourceIds = await seedCardsBulk(user.sbHeaders, source.deckId, [
      { front: 'SINGLE-01 MoveSub', back: 'Answer 01', subdeckId: alphaId },
      { front: 'SINGLE-02 MoveDeck', back: 'Answer 02', subdeckId: alphaId },
      { front: 'SINGLE-03 DeleteMe', back: 'Answer 03', subdeckId: alphaId },
      { front: 'SINGLE-04 Control', back: 'Answer 04', subdeckId: alphaId },
    ]);
    await seedCardsBulk(user.sbHeaders, target.deckId, [
      { front: 'TARGET-00 Base', back: 'Base Answer', subdeckId: target.rootId },
    ]);

    await test.step('1. Sign in and open Source Deck', async () => {
      await initEnglishPageAndSignIn(page, user);
      await page.goto(`/decks/${source.deckId}`);
      await expect(page.locator('.cards-head h2')).toHaveText('All cards (4)', { timeout: 20_000 });
    });

    await test.step('2. SINGLE-01: Add 2 flags + move to Subdeck Beta from Card Viewer', async () => {
      await page.locator('.card-row .card-open', { hasText: 'SINGLE-01 MoveSub' }).click();
      const viewer = page.locator('.viewer-root');
      await expect(viewer).toBeVisible({ timeout: 15_000 });

      await viewer.getByRole('button', { name: 'Card flags' }).click();
      const menu = page.locator('.menu-panel[role="menu"]');
      await expect(menu).toBeVisible({ timeout: 10_000 });
      for (const flagName of ['Important', 'Difficult']) {
        const item = menu.locator('[role="menuitemcheckbox"]', { hasText: flagName });
        await expect(item).toBeVisible({ timeout: 10_000 });
        await item.click();
        await expect(item).toHaveAttribute('aria-checked', 'true', { timeout: 15_000 });
      }
      await page.locator('.menu-root .menu-backdrop').click();
      await expect(menu).toBeHidden({ timeout: 10_000 });

      await viewer.getByRole('button', { name: 'More options' }).click();
      await expect(menu).toBeVisible({ timeout: 10_000 });
      await menu.locator('[role="menuitem"]', { hasText: 'Move within deck' }).click();
      const sheet = page.locator('.sheet-root[role="dialog"]');
      await expect(sheet).toBeVisible({ timeout: 10_000 });
      await sheet.locator('.row', { hasText: SUB_BETA }).click();
      await sheet.getByRole('button', { name: 'Move card' }).click();
      await expect(sheet).toBeHidden({ timeout: 20_000 });
    });

    await test.step('3. SINGLE-02: Move to Target Deck from Card Viewer', async () => {
      await page.locator('.card-row .card-open', { hasText: 'SINGLE-02 MoveDeck' }).click();
      const viewer = page.locator('.viewer-root');
      await expect(viewer).toBeVisible({ timeout: 15_000 });

      await viewer.getByRole('button', { name: 'More options' }).click();
      const menu = page.locator('.menu-panel[role="menu"]');
      await expect(menu).toBeVisible({ timeout: 10_000 });
      await menu.locator('[role="menuitem"]', { hasText: 'Move to another deck' }).click();

      const sheet = page.locator('.sheet-root[role="dialog"]');
      await expect(sheet).toBeVisible({ timeout: 15_000 });
      await sheet.locator('.row', { hasText: TARGET_DECK }).click();
      await expect(sheet).toBeHidden({ timeout: 30_000 });
      await expect(page.locator('.card-row', { hasText: 'SINGLE-02 MoveDeck' })).toHaveCount(0, { timeout: 20_000 });
    });

    await test.step('4. SINGLE-03: Delete card from Card Viewer', async () => {
      await page.locator('.card-row .card-open', { hasText: 'SINGLE-03 DeleteMe' }).click();
      const viewer = page.locator('.viewer-root');
      await expect(viewer).toBeVisible({ timeout: 15_000 });

      await viewer.getByRole('button', { name: 'More options' }).click();
      const menu = page.locator('.menu-panel[role="menu"]');
      await expect(menu).toBeVisible({ timeout: 10_000 });
      await menu.locator('[role="menuitem"]', { hasText: 'Delete card' }).click();

      const confirmDialog = page.locator('[role="alertdialog"], [role="dialog"]').last();
      await confirmDialog.getByRole('button', { name: 'Delete card' }).click();
      await expect(page.locator('.card-row', { hasText: 'SINGLE-03 DeleteMe' })).toHaveCount(0, { timeout: 20_000 });
    });

    await test.step('5. Reload Source & Target Decks and verify UI + prod Postgres', async () => {
      await page.goto(`/decks/${source.deckId}`);
      await expect(page.locator('.cards-head h2')).toHaveText('All cards (2)', { timeout: 25_000 });
      await expect(page.locator('.card-row', { hasText: 'SINGLE-01 MoveSub' })).toHaveCount(1);
      await expect(page.locator('.card-row', { hasText: 'SINGLE-04 Control' })).toHaveCount(1);

      await page.goto(`/decks/${target.deckId}`);
      await expect(page.locator('.cards-head h2')).toHaveText('All cards (2)', { timeout: 25_000 });
      await expect(page.locator('.card-row', { hasText: 'SINGLE-02 MoveDeck' })).toHaveCount(1);

      expect(await fetchDeckCardCount(user.sbHeaders, source.deckId)).toBe(2);
      expect(await fetchDeckCardCount(user.sbHeaders, target.deckId)).toBe(2);

      const sourceRows = await fetchCardsStatic(user.sbHeaders, source.deckId);
      const sourceActive = sourceRows.filter((r) => !r.deleted_at);
      expect(sourceActive.length).toBe(2);

      const s01 = sourceActive.find((r) => r.id === seededSourceIds['SINGLE-01 MoveSub']);
      expect(Number(s01?.subdeck_id)).toBe(betaId);
      const s04 = sourceActive.find((r) => r.id === seededSourceIds['SINGLE-04 Control']);
      expect(Number(s04?.subdeck_id)).toBe(alphaId);
      expect(sourceRows.find((r) => r.id === seededSourceIds['SINGLE-02 MoveDeck'])?.deleted_at).toBeTruthy();
      expect(sourceRows.find((r) => r.id === seededSourceIds['SINGLE-03 DeleteMe'])?.deleted_at).toBeTruthy();

      const targetRows = await fetchCardsStatic(user.sbHeaders, target.deckId);
      const targetActive = targetRows.filter((r) => !r.deleted_at);
      expect(targetActive.length).toBe(2);
      const movedS02 = targetActive.find((r) => normalizeFieldText(r.note_fields?.[0] || r.question) === 'SINGLE-02 MoveDeck');
      expect(movedS02).toBeTruthy();
      expect(Number(movedS02?.subdeck_id)).toBe(target.rootId);

      const personal = await fetchPersonalStudyAll(user.sbHeaders, user.supabaseUid);
      const s01Flags = new Set(
        personal
          .filter((r) => r.kind === 'assignment' && !r.deleted && r.deck_id === source.deckId && r.card_id === seededSourceIds['SINGLE-01 MoveSub'])
          .map((r) => r.flag_id),
      );
      expect(s01Flags.has('starter-important')).toBe(true);
      expect(s01Flags.has('starter-wording')).toBe(true);
    });
  } finally {
    await cleanupDisposableUser(user, deckIds);
  }
});
