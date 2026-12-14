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

const DECK_NAME = 'Card CRUD Postgres QA';

const INITIAL_CARDS: Array<[string, string]> = [
  ['CRUD-C01 Capital of France', 'Paris'],
  ['CRUD-C02 Largest planet', 'Jupiter'],
  ['CRUD-C03 Chemical symbol for gold', 'Au'],
  ['CRUD-C04 Boiling point of water', '100 C'],
  ['CRUD-C05 Author of Don Quixote', 'Cervantes'],
  ['CRUD-C06 Speed of light unit', 'Meters per second'],
  ['CRUD-C07 Powerhouse of the cell', 'Mitochondria'],
  ['CRUD-C08 Tallest mountain', 'Mount Everest'],
  ['CRUD-C09 Closest star to Earth', 'The Sun'],
  ['CRUD-C10 Primary gas in air', 'Nitrogen'],
];

const ADDED_CARDS: Array<[string, string]> = [
  ['CRUD-N01 Enzyme for DNA', 'DNA polymerase'],
  ['CRUD-N02 Smallest prime', 'Two'],
  ['CRUD-N03 Café & caféine', 'Coffee & caffeine'],
  ['CRUD-N04 Ocean between Europe and America', 'Atlantic Ocean'],
  ['CRUD-N05 Hardest natural mineral', 'Diamond'],
];

const EDITED_CARDS: Array<{ match: string; front: string; back: string }> = [
  {
    match: 'CRUD-C01 Capital of France',
    front: 'CRUD-C01 Capital of France (edited)',
    back: 'Paris — Île-de-France',
  },
  {
    match: 'CRUD-C02 Largest planet',
    front: 'CRUD-C02 Largest planet (edited)',
    back: 'Jupiter (gas giant)',
  },
  {
    match: 'CRUD-N01 Enzyme for DNA',
    front: 'CRUD-N01 Enzyme for DNA (edited)',
    back: 'DNA polymerase III',
  },
];

const DELETED_MATCHES: string[] = [
  'CRUD-C03 Chemical symbol for gold',
  'CRUD-C02 Largest planet (edited)',
  'CRUD-N02 Smallest prime',
];

const EXPECTED_FINAL_CARDS: Array<[string, string]> = [
  ['CRUD-C01 Capital of France (edited)', 'Paris — Île-de-France'],
  ['CRUD-C04 Boiling point of water', '100 C'],
  ['CRUD-C05 Author of Don Quixote', 'Cervantes'],
  ['CRUD-C06 Speed of light unit', 'Meters per second'],
  ['CRUD-C07 Powerhouse of the cell', 'Mitochondria'],
  ['CRUD-C08 Tallest mountain', 'Mount Everest'],
  ['CRUD-C09 Closest star to Earth', 'The Sun'],
  ['CRUD-C10 Primary gas in air', 'Nitrogen'],
  ['CRUD-N01 Enzyme for DNA (edited)', 'DNA polymerase III'],
  ['CRUD-N03 Café & caféine', 'Coffee & caffeine'],
  ['CRUD-N04 Ocean between Europe and America', 'Atlantic Ocean'],
  ['CRUD-N05 Hardest natural mineral', 'Diamond'],
];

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

async function createDisposableProdUser() {
  const email = `mopiq-e2e-crud-web-${Date.now()}-${randomUUID().slice(0, 8)}@example.com`;
  const password = `Pw!${randomUUID()}a9`;
  const name = 'Card CRUD Web';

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

async function seedTenCardPostgresDeck(sbHeaders: Record<string, string>) {
  const now = Date.now();
  const ankiDeckId = Math.floor(now);
  const deckFirebaseId = `01${randomUUID().replace(/-/g, '').toUpperCase().slice(0, 24)}`;
  const deckPayload = {
    id: deckFirebaseId,
    name: DECK_NAME,
    topic: 'other',
    decks: { [String(ankiDeckId)]: { id: ankiDeckId, name: DECK_NAME, desc: '', conf: 1 } },
    noteModels: {
      '777000001': {
        id: 777000001,
        name: 'ankiFlashcardsBrandedDefault',
        type: 0,
        did: ankiDeckId,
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
      operations: [
        { id: 1, entity: 'deck', operation: 'create', record_id: deckFirebaseId, payload: JSON.stringify(deckPayload) },
      ],
    }),
  });
  const createBody = (await createRes.json()) as { results?: Array<{ data?: { deckId?: string } }> };
  const deckId = createBody.results?.[0]?.data?.deckId;
  if (!createRes.ok || !deckId) throw new Error(`deck.create failed: ${JSON.stringify(createBody)}`);

  const seededIds: Record<string, string> = {};
  for (let i = 0; i < INITIAL_CARDS.length; i += 1) {
    const [q, a] = INITIAL_CARDS[i];
    const cardId = randomUUID();
    const noteId = randomUUID();
    const cRes = await fetch(`${SUPABASE_URL}/functions/v1/save_owned_card`, {
      method: 'POST',
      headers: sbHeaders,
      body: JSON.stringify({
        deckVersionId: deckId,
        cardId,
        noteId,
        noteGuid: noteId,
        fields: [q, a],
        subdeckId: ankiDeckId,
        position: i + 1,
        hasAudio: false,
        tags: [],
        templateIndex: 0,
        updatedAt: new Date().toISOString(),
      }),
    });
    if (!cRes.ok) throw new Error(`save_owned_card #${i + 1} failed (${cRes.status}): ${await cRes.text()}`);
    seededIds[q] = cardId;
  }

  return { deckId, seededIds };
}

async function replaceEditorField(page: Page, index: 0 | 1, text: string) {
  const field = page.locator('.creator-root .editor-frame .card-prose').nth(index);
  await expect(field).toBeVisible({ timeout: 15_000 });
  await field.click();
  await page.keyboard.press('Meta+A');
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Backspace');
  await field.pressSequentially(text, { delay: 10 });
}

async function verifyBackendCardState(sbHeaders: Record<string, string>, deckId: string, seededIds: Record<string, string>) {
  // 1) Deck metadata card_count
  const deckRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_user_deck`, {
    method: 'POST',
    headers: sbHeaders,
    body: JSON.stringify({ p_deck_id: deckId }),
  });
  expect(deckRes.ok, `get_user_deck failed (${deckRes.status})`).toBe(true);
  const deckRows = (await deckRes.json()) as Array<{ card_count?: number }>;
  expect(deckRows[0]?.card_count, 'Deck card_count in Postgres must be 12').toBe(12);

  // 2) Browse RPC active cards
  const browseRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/browse_deck_cards_v2`, {
    method: 'POST',
    headers: sbHeaders,
    body: JSON.stringify({
      p_deck_version_id: deckId,
      p_query: '',
      p_has_image: false,
      p_has_audio: false,
      p_status: null,
      p_last_answers: [],
      p_any_flag: false,
      p_flag_ids: [],
      p_subdeck_ids: null,
      p_sort: 'byPosition',
      p_ascending: true,
      p_limit: 60,
      p_offset: 0,
    }),
  });
  expect(browseRes.ok, `browse_deck_cards_v2 failed (${browseRes.status})`).toBe(true);
  const browseRows = (await browseRes.json()) as Array<{
    id: string;
    question?: string;
    answer?: string;
    note_fields?: string[];
    total_count?: number;
  }>;
  expect(browseRows.length, 'browse_deck_cards_v2 must return 12 active cards').toBe(12);
  expect(Number(browseRows[0]?.total_count), 'browse_deck_cards_v2 total_count must be 12').toBe(12);

  const browsePairs = browseRows.map((row) => [
    normalizeFieldText(row.note_fields?.[0] || row.question),
    normalizeFieldText(row.note_fields?.[1] || row.answer),
  ]);
  const sortedActual = [...browsePairs].sort((a, b) => a[0].localeCompare(b[0]));
  const sortedExpected = [...EXPECTED_FINAL_CARDS].sort((a, b) => a[0].localeCompare(b[0]));
  expect(sortedActual, 'Active cards in browse_deck_cards_v2 must match exact expected 12 cards').toEqual(sortedExpected);

  // 3) Direct cards_static inspection (active rows + tombstones)
  const staticRes = await fetch(
    `${SUPABASE_URL}/rest/v1/cards_static?deck_version_id=eq.${encodeURIComponent(deckId)}&select=id,question,answer,note_fields,deleted_at`,
    { method: 'GET', headers: sbHeaders },
  );
  expect(staticRes.ok, `cards_static query failed (${staticRes.status})`).toBe(true);
  const staticRows = (await staticRes.json()) as Array<{
    id: string;
    question?: string;
    answer?: string;
    note_fields?: string[];
    deleted_at?: string | null;
  }>;
  const activeStatic = staticRows.filter((row) => !row.deleted_at);
  expect(activeStatic.length, 'cards_static must have exactly 12 non-deleted rows').toBe(12);

  const staticPairs = activeStatic.map((row) => [
    normalizeFieldText(row.note_fields?.[0] || row.question),
    normalizeFieldText(row.note_fields?.[1] || row.answer),
  ]);
  expect([...staticPairs].sort((a, b) => a[0].localeCompare(b[0]))).toEqual(sortedExpected);

  // Verify no duplicates by ID or question
  expect(new Set(activeStatic.map((r) => r.id)).size).toBe(12);
  expect(new Set(staticPairs.map(([q]) => q)).size).toBe(12);

  // Verify deleted original cards (C02, C03) are tombstoned or absent
  for (const deletedOriginal of ['CRUD-C02 Largest planet', 'CRUD-C03 Chemical symbol for gold']) {
    const id = seededIds[deletedOriginal];
    const row = staticRows.find((r) => r.id === id);
    expect(!row || Boolean(row.deleted_at), `Deleted card ${deletedOriginal} must be deleted or tombstoned`).toBe(true);
  }
  // Verify none of the 3 deleted fronts exist in active cards
  const activeFronts = new Set(staticPairs.map(([q]) => q));
  for (const deletedFront of DELETED_MATCHES) {
    expect(activeFronts.has(deletedFront), `Deleted card "${deletedFront}" must not be active`).toBe(false);
  }
}

test.describe.configure({ mode: 'serial' });
test.setTimeout(240_000);

test('Prod Postgres Card CRUD: 10 seeded + 5 adds + 3 edits + 3 deletes -> reload & Supabase verify (Web)', async ({ page }, testInfo) => {
  test.skip(
    process.env.E2E_CARD_CRUD_PROD !== '1' && process.env.E2E_RELEASE_PROD !== '1',
    'Production Postgres card CRUD E2E only; run with E2E_CARD_CRUD_PROD=1.',
  );

  const user = await createDisposableProdUser();
  let deckId = '';

  try {
    const { deckId: seededDeckId, seededIds } = await seedTenCardPostgresDeck(user.sbHeaders);
    deckId = seededDeckId;

    await page.addInitScript(({ fbUid, sbUid }) => {
      localStorage.setItem('mopiq-language', 'en');
      localStorage.setItem('mopiq-theme', 'light');
      localStorage.setItem('mopiq-analytics-consent', 'denied');
      localStorage.setItem(`mopiq.studyTutorial.${fbUid}`, 'complete');
      localStorage.setItem(`mopiq.studyTutorial.${sbUid}`, 'complete');
    }, { fbUid: user.firebaseUid, sbUid: user.supabaseUid });

    await test.step('1. Sign in and open 10-card Postgres deck', async () => {
      await page.goto('/login');
      await page.locator('input[type="email"]').fill(user.email);
      await page.locator('input[type="password"]').fill(user.password);
      await page.locator('form button[type="submit"]').click();
      await expect(page).toHaveURL(/\/decks/, { timeout: 30_000 });

      await page.goto(`/decks/${deckId}`);
      await expect(page.getByRole('heading', { name: DECK_NAME })).toBeVisible({ timeout: 20_000 });
      await expect(page.locator('.card-row:not(.skeleton-row)')).toHaveCount(10, { timeout: 20_000 });
    });

    await test.step('2. Add 5 new cards (N01-N05) via Card Editor UI', async () => {
      await page.locator('button.tool.add').click();
      await expect(page.locator('.creator-root')).toBeVisible({ timeout: 15_000 });

      for (const [front, back] of ADDED_CARDS) {
        await replaceEditorField(page, 0, front);
        await replaceEditorField(page, 1, back);
        const saveBtn = page.locator('.creator-root button.save');
        await saveBtn.click();
        // Wait for form to clear after save (keepOpen resets front editor to empty)
        await expect(page.locator('.creator-root .editor-frame').first()).toHaveClass(/empty/, { timeout: 20_000 });
      }

      await page.locator('.creator-root button[aria-label="Close"]').click();
      await expect(page.locator('.creator-root')).toBeHidden({ timeout: 10_000 });
      await expect(page.locator('.card-row:not(.skeleton-row)')).toHaveCount(15, { timeout: 20_000 });
    });

    await test.step('3. Edit 3 cards (C01, C02, and newly added N01)', async () => {
      for (const item of EDITED_CARDS) {
        const row = page.locator('.card-row', { hasText: item.match }).first();
        await expect(row).toBeVisible({ timeout: 15_000 });
        await row.scrollIntoViewIfNeeded();
        await row.locator('.menu-btn').click();
        const menu = page.locator('.menu-panel[role="menu"]');
        await expect(menu).toBeVisible({ timeout: 10_000 });
        await menu.getByRole('menuitem', { name: /Edit card/i }).click();

        await expect(page.locator('.creator-root')).toBeVisible({ timeout: 15_000 });
        await expect(page.locator('.creator-root .editor-frame').first()).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
        await replaceEditorField(page, 0, item.front);
        await replaceEditorField(page, 1, item.back);
        await page.locator('.creator-root button.save').click();
        await expect(page.locator('.card-row', { hasText: item.front }).first()).toBeVisible({ timeout: 20_000 });
        await expect(page.locator('.card-row', { hasText: item.front }).first()).toContainText(item.back, { timeout: 15_000 });
      }
      const closeEditorBtn = page.locator('.creator-root button[aria-label="Close"]');
      if (await closeEditorBtn.isVisible().catch(() => false)) {
        await closeEditorBtn.click();
        await expect(page.locator('.creator-root')).toBeHidden({ timeout: 10_000 });
      }
    });

    await test.step('4. Delete 3 cards (untouched C03, edited C02, newly added N02)', async () => {
      for (const match of DELETED_MATCHES) {
        const row = page.locator('.card-row', { hasText: match }).first();
        await expect(row).toBeVisible({ timeout: 15_000 });
        await row.scrollIntoViewIfNeeded();
        await row.locator('.menu-btn').click();
        const menu = page.locator('.menu-panel[role="menu"]');
        await expect(menu).toBeVisible({ timeout: 10_000 });
        await menu.getByRole('menuitem', { name: /Delete card/i }).click();

        const dialog = page.getByRole('dialog');
        await expect(dialog).toBeVisible({ timeout: 10_000 });
        await dialog.getByRole('button', { name: /Delete card/i }).click();
        await expect(page.locator('.card-row', { hasText: match })).toHaveCount(0, { timeout: 20_000 });
      }
      await expect(page.locator('.card-row:not(.skeleton-row)')).toHaveCount(12, { timeout: 15_000 });
    });

    await test.step('5. Reload page and verify UI & prod Supabase Postgres state', async () => {
      await page.reload();
      await expect(page.getByRole('heading', { name: DECK_NAME })).toBeVisible({ timeout: 20_000 });
      await expect(page.locator('.card-row:not(.skeleton-row)')).toHaveCount(12, { timeout: 20_000 });

      for (const [front, back] of EXPECTED_FINAL_CARDS) {
        const row = page.locator('.card-row', { hasText: front });
        await expect(row, `Expected surviving card "${front}" after reload`).toHaveCount(1);
        await expect(row).toContainText(back);
      }
      for (const deletedFront of DELETED_MATCHES) {
        await expect(page.locator('.card-row', { hasText: deletedFront })).toHaveCount(0);
      }
      await testInfo.attach('web-prod-card-crud-final', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });

      await verifyBackendCardState(user.sbHeaders, deckId, seededIds);
      await page.waitForTimeout(800);
    });
  } finally {
    if (deckId) {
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
});
