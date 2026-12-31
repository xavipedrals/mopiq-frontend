import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

/**
 * Production Large-Deck Duplicates Scanner E2E (Web) — Rolando's 2,447-card MCAT deck.
 *
 * Covers the complete multi-hop (> 2,000 cards) duplicate scan flow against live production
 * Firebase + Supabase + OpenAI (no mocks, disposable account always deleted in `finally`):
 *   1. Creates a disposable prod Firebase + Supabase account and grants real RevenueCat
 *      `anki_premium` via `e2e_grant_test_premium_v1` (waits for `has_paid_access === true`).
 *   2. Seeds Rolando's real 2,447-card MCAT Postgres deck from the local gitignored fixture
 *      (`MOPIQ_DUPLICATES_FIXTURE` or `anki-supabase-local/.local-fixtures/rolando_mcat_deck.json`)
 *      via `bulk_sync`.
 *   3. Signs in, opens the deck, clicks **Duplicates**, and waits for the live multi-hop
 *      `scan_deck_duplicates_v1` job to finish across all 2,447 cards.
 *   4. Verifies Exact & Similar filter chips render real MCAT duplicate groups (`>= 10` exact,
 *      `>= 1` similar).
 *   5. Opens an Exact duplicate group and deletes its duplicate card(s); opens a Similar group
 *      and dismisses it via **Keep all · Not duplicates**.
 *   6. Confirms exact production Postgres state: `scan_deck_duplicates_v1` completed with
 *      `cardCount === 2447` (> 2,000 limit) and `dismissedCount >= 1`, and `get_user_deck`
 *      reflects the deleted duplicate card(s).
 */

const DEFAULT_SUPPORT_ENV_PATH = '/Users/xavierpedralscamprubi/iosProjects/mopiq/customScripts/mopiq_support_tools/.env';
const DEFAULT_FIXTURE_PATH =
  '/Users/xavierpedralscamprubi/iosProjects/anki-server/anki-supabase-local/.local-fixtures/rolando_chem_pre_duplicates_deck.json';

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

interface FixtureCard {
  id: string;
  note_id?: string;
  question?: string;
  answer?: string;
  has_image?: boolean;
  has_audio?: boolean;
}

function loadEnvKey(keyName: string): string {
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

function loadRolandoFixtureCards(): FixtureCard[] {
  const fixturePath = process.env.MOPIQ_DUPLICATES_FIXTURE?.trim() || DEFAULT_FIXTURE_PATH;
  if (!existsSync(fixturePath)) {
    throw new Error(
      `Rolando MCAT fixture not found at ${fixturePath}. `
      + 'Generate it via: node /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-supabase-local/scripts/export_duplicate_test_fixture.mjs',
    );
  }
  const parsed = JSON.parse(readFileSync(fixturePath, 'utf8')) as { cards?: FixtureCard[] };
  if (!Array.isArray(parsed.cards) || parsed.cards.length < 2001) {
    throw new Error(`Expected >2,000 cards in ${fixturePath}, got ${parsed.cards?.length ?? 0}`);
  }
  return parsed.cards;
}

async function createDisposablePremiumProdUser() {
  const proxySecret = loadEnvKey('E2E_GRANT_TEST_PREMIUM_SECRET');
  if (!proxySecret) {
    throw new Error('Set E2E_GRANT_TEST_PREMIUM_SECRET or E2E_GRANT_TEST_PREMIUM_SECRET_FILE before running.');
  }

  const email = `mopiq-e2e-dups-web-${Date.now()}-${randomUUID().slice(0, 8)}@example.com`;
  const password = `Pw!${randomUUID()}a9`;
  const name = 'Duplicates E2E Web';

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
  if (!metaRes.ok) throw new Error(`auth metadata update failed (${metaRes.status})`);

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

  const grantRes = await fetch(`${SUPABASE_URL}/functions/v1/e2e_grant_test_premium_v1`, {
    method: 'POST',
    headers: { ...sbHeaders, 'x-e2e-grant-secret': proxySecret },
    body: JSON.stringify({}),
  });
  if (!grantRes.ok) {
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
    await new Promise((r) => setTimeout(r, 1500));
  }
  expect(paid, 'Timed out waiting for RevenueCat webhook -> has_paid_access=true').toBe(true);

  return {
    email,
    password,
    firebaseUid: fb.localId,
    firebaseIdToken: fb.idToken,
    supabaseUid: session.supabase_uid,
    sbHeaders,
  };
}

async function seedRolandoDeckViaBulkSync(
  sbHeaders: Record<string, string>,
  deckName: string,
  fixtureCards: FixtureCard[],
) {
  const now = Date.now();
  const rootId = Math.floor(now);
  const deckFirebaseId = `01${randomUUID().replace(/-/g, '').toUpperCase().slice(0, 24)}`;
  const nowIso = new Date(now).toISOString();

  const deckPayload = {
    id: deckFirebaseId,
    name: deckName,
    topic: 'biology',
    decks: { [String(rootId)]: { id: rootId, name: deckName, desc: '', conf: 1 } },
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

  const serviceRoleKey = loadEnvKey('SUPABASE_SERVICE_ROLE_KEY');
  const noteIdMap = new Map<string, string>();
  const preparedCards = fixtureCards.map((card, idx) => {
    const srcNoteKey = card.note_id || card.id || `note_${idx}`;
    let noteId = noteIdMap.get(srcNoteKey);
    if (!noteId) {
      noteId = randomUUID();
      noteIdMap.set(srcNoteKey, noteId);
    }
    return {
      cardId: randomUUID(),
      noteId,
      question: card.question || '',
      answer: card.answer || '',
      hasImage: Boolean(card.has_image),
      hasAudio: Boolean(card.has_audio),
      position: idx + 1,
    };
  });

  if (serviceRoleKey) {
    const serviceHeaders = {
      'Content-Type': 'application/json',
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      Prefer: 'return=minimal',
    };
    const BATCH_SIZE = 400;
    for (let offset = 0; offset < preparedCards.length; offset += BATCH_SIZE) {
      const rows = preparedCards.slice(offset, offset + BATCH_SIZE).map((c) => ({
        id: c.cardId,
        deck_version_id: deckId,
        note_id: c.noteId,
        note_guid: c.noteId,
        subdeck_id: rootId,
        template_index: 0,
        position: c.position,
        question: c.question,
        answer: c.answer,
        has_image: c.hasImage,
        has_audio: c.hasAudio,
        note_fields: [c.question, c.answer],
        note_tags: [],
        note_model_id: '777000001',
        anki_branded_version: 1,
        updated_at: nowIso,
      }));
      const insertRes = await fetch(`${SUPABASE_URL}/rest/v1/cards_static`, {
        method: 'POST',
        headers: serviceHeaders,
        body: JSON.stringify(rows),
      });
      if (!insertRes.ok) {
        throw new Error(`cards_static insert @${offset} failed (${insertRes.status}): ${(await insertRes.text()).slice(0, 300)}`);
      }
    }
    const patchRes = await fetch(`${SUPABASE_URL}/rest/v1/deck_versions?id=eq.${encodeURIComponent(deckId)}`, {
      method: 'PATCH',
      headers: serviceHeaders,
      body: JSON.stringify({ card_count: preparedCards.length }),
    });
    if (!patchRes.ok) {
      throw new Error(`deck_versions card_count patch failed (${patchRes.status}): ${(await patchRes.text()).slice(0, 300)}`);
    }
  } else {
    const BATCH_SIZE = 500;
    for (let offset = 0; offset < preparedCards.length; offset += BATCH_SIZE) {
      const cards = preparedCards.slice(offset, offset + BATCH_SIZE).map((c) => ({
        cardId: c.cardId,
        noteId: c.noteId,
        noteGuid: c.noteId,
        fields: [c.question, c.answer],
        subdeckId: rootId,
        question: c.question,
        answer: c.answer,
        hasImage: c.hasImage,
        hasAudio: c.hasAudio,
        tags: [],
        updatedAt: nowIso,
        noteModelId: '777000001',
        templateIndex: 0,
        position: c.position,
      }));
      const seedRes = await fetch(`${SUPABASE_URL}/functions/v1/import_cards_batch_v1`, {
        method: 'POST',
        headers: sbHeaders,
        body: JSON.stringify({ deckId, cards }),
      });
      if (!seedRes.ok) {
        throw new Error(`import_cards_batch_v1 @${offset} failed (${seedRes.status}): ${(await seedRes.text()).slice(0, 300)}`);
      }
    }
  }

  return { deckId, totalSeeded: fixtureCards.length };
}

test.describe.configure({ mode: 'serial' });
test.setTimeout(420_000);

test('Prod Large-Deck Duplicates Scanner (Rolando 3,250-card Chem pre-duplicates deck, Web)', async ({ page }) => {
  test.skip(
    process.env.E2E_DECK_DUPLICATES_PROD !== '1' && process.env.E2E_RELEASE_PROD !== '1',
    'Production large-deck duplicates E2E only; run with E2E_DECK_DUPLICATES_PROD=1.',
  );

  const fixtureCards = loadRolandoFixtureCards();
  const deckName = 'Rolando Chemistry Duplicates E2E';
  const user = await createDisposablePremiumProdUser();
  let deckId = '';

  try {
    const seeded = await seedRolandoDeckViaBulkSync(user.sbHeaders, deckName, fixtureCards);
    deckId = seeded.deckId;

    await page.addInitScript(({ fbUid, sbUid }) => {
      localStorage.setItem('mopiq-language', 'en');
      localStorage.setItem('mopiq-theme', 'light');
      localStorage.setItem('mopiq-analytics-consent', 'denied');
      localStorage.setItem(`mopiq.studyTutorial.${fbUid}`, 'complete');
      localStorage.setItem(`mopiq.studyTutorial.${sbUid}`, 'complete');
    }, { fbUid: user.firebaseUid, sbUid: user.supabaseUid });

    await test.step(`1. Sign in as disposable Premium user and open Rolando ${seeded.totalSeeded}-card deck`, async () => {
      await page.goto('/login');
      await page.locator('input[type="email"]').fill(user.email);
      await page.locator('input[type="password"]').fill(user.password);
      await page.locator('form button[type="submit"]').click();
      await expect(page).toHaveURL(/\/decks/, { timeout: 30_000 });

      await page.goto(`/decks/${deckId}`);
      await expect(page.getByRole('heading', { name: deckName })).toBeVisible({ timeout: 25_000 });
    });

    await test.step(`2. Run Duplicates scan across all ${seeded.totalSeeded} cards`, async () => {
      const dupButton = page.getByTestId('browse-duplicates-desktop');
      await expect(dupButton).toBeVisible({ timeout: 20_000 });
      await dupButton.click();

      // Wait for real multi-hop prod scan_deck_duplicates_v1 (v3 DeepSeek verifier) to complete (up to 4 min).
      const summaryBar = page.locator('.dup-summary-bar');
      await expect(summaryBar).toBeVisible({ timeout: 240_000 });
      await expect(summaryBar).toContainText(/duplicate groups? found/i, { timeout: 15_000 });
    });

    await test.step('3. Similar 2-card KEEP/DELETE swap + delete 1, dismiss 1, fast Clean Exact, confirmed Clean All', async () => {
      const allChip = page.locator('.dup-filter-chips .dup-chip').nth(0);
      const exactChip = page.locator('.dup-filter-chips .dup-chip').nth(1);
      const similarChip = page.locator('.dup-filter-chips .dup-chip').nth(2);
      await expect(exactChip).toBeVisible();
      await expect(similarChip).toBeVisible();

      const exactTextBefore = (await exactChip.textContent()) || '';
      const similarTextBefore = (await similarChip.textContent()) || '';
      const exactBefore = Number(exactTextBefore.match(/(\d+)/)?.[1] || '0');
      const similarBefore = Number(similarTextBefore.match(/(\d+)/)?.[1] || '0');
      expect(exactBefore, `Expected >= 10 natural exact groups in Rolando deck, got "${exactTextBefore}"`).toBeGreaterThanOrEqual(10);
      expect(similarBefore, `Expected >= 1 semantic group in Rolando deck, got "${similarTextBefore}"`).toBeGreaterThanOrEqual(1);

      // 3a. Open first Similar group -> test 2-card KEEP/DELETE swap -> delete 1 duplicate
      await similarChip.click();
      await page.locator('.dup-group-row').first().click();
      const cardsInPane = page.locator('.dup-card-pick');
      await expect(cardsInPane.first()).toBeVisible({ timeout: 10_000 });
      if ((await cardsInPane.count()) === 2) {
        const keepCard = page.locator('.dup-card-pick.keep').first();
        const delCard = page.locator('.dup-card-pick.del').first();
        const keepText = (await keepCard.textContent()) || '';
        await keepCard.click();
        // After tapping the sole KEEP card in a 2-card group, the other card should now have .keep!
        await expect(page.locator('.dup-card-pick.keep')).toHaveCount(1);
        const swappedKeepText = (await page.locator('.dup-card-pick.keep').first().textContent()) || '';
        expect(swappedKeepText).not.toBe(keepText);
        // Swap back to recommended card before deleting
        await page.locator('.dup-card-pick.keep').first().click();
        await expect(delCard).toBeVisible();
      }
      const deleteBtn = page.locator('.dup-btn-delete');
      await expect(deleteBtn).toBeVisible({ timeout: 10_000 });
      await deleteBtn.click();
      await expect(similarChip).not.toHaveText(similarTextBefore, { timeout: 20_000 });

      // 3b. Dismiss next Similar group ("Keep all · Not duplicates")
      const similarTextAfterDelete = (await similarChip.textContent()) || '';
      const similarAfterDelete = Number(similarTextAfterDelete.match(/(\d+)/)?.[1] || '0');
      if (similarAfterDelete >= 1) {
        await page.locator('.dup-group-row').first().click();
        const dismissBtn = page.locator('.dup-btn-dismiss');
        await expect(dismissBtn).toBeVisible({ timeout: 10_000 });
        await dismissBtn.click();
        await expect(similarChip).not.toHaveText(similarTextAfterDelete, { timeout: 20_000 });
      }

      // 3c. Clean Exact — assert fast batch deletion (< 20s via delete_cards_batch_for_caller_v1)
      await allChip.click();
      const cleanExactBtn = page.getByTestId('dup-clean-exact');
      await expect(cleanExactBtn).toBeVisible({ timeout: 10_000 });
      const cleanExactStart = Date.now();
      await cleanExactBtn.click();
      await expect(cleanExactBtn).toBeHidden({ timeout: 20_000 });
      const cleanExactSec = ((Date.now() - cleanExactStart) / 1000).toFixed(2);
      console.log(`[web-dups-e2e] Clean Exact finished in ${cleanExactSec}s`);

      // 3d. Clean All (confirmed dialog) — delete all remaining Similar duplicates rapidly
      const emptyClean = page.getByTestId('dup-empty-clean');
      if (!(await emptyClean.isVisible())) {
        const cleanAllBtn = page.getByTestId('dup-clean-all');
        await expect(cleanAllBtn).toBeVisible({ timeout: 10_000 });
        page.once('dialog', (dialog) => dialog.accept());
        const cleanAllStart = Date.now();
        await cleanAllBtn.click();
        await expect(emptyClean).toBeVisible({ timeout: 20_000 });
        const cleanAllSec = ((Date.now() - cleanAllStart) / 1000).toFixed(2);
        console.log(`[web-dups-e2e] Clean All finished in ${cleanAllSec}s`);
      }
      await page.waitForTimeout(1000);
    });

    await test.step(`4. Verify production Supabase v3 scan (${seeded.totalSeeded} cards), tombstones, and card_count`, async () => {
      const scanRes = await fetch(`${SUPABASE_URL}/functions/v1/scan_deck_duplicates_v1`, {
        method: 'POST',
        headers: user.sbHeaders,
        body: JSON.stringify({ action: 'status', deckId }),
      });
      expect(scanRes.ok, `scan status failed (${scanRes.status})`).toBe(true);
      const scanBody = (await scanRes.json()) as {
        scan?: { status?: string; cardCount?: number; dismissedCount?: number; groups?: unknown[] };
      };
      const scan = scanBody.scan;
      expect(scan?.status).toBe('completed');
      expect(
        scan?.cardCount,
        `Expected all ${seeded.totalSeeded} cards scanned (> 2,000 cap), got ${scan?.cardCount}`,
      ).toBe(seeded.totalSeeded);
      expect(scan?.dismissedCount ?? 0).toBeGreaterThanOrEqual(1);
      expect(scan?.groups?.length ?? -1).toBe(0);

      const deckRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_user_deck`, {
        method: 'POST',
        headers: user.sbHeaders,
        body: JSON.stringify({ p_deck_id: deckId }),
      });
      expect(deckRes.ok).toBe(true);
      const deckRows = (await deckRes.json()) as Array<{ card_count?: number }>;
      const remaining = Number(deckRows?.[0]?.card_count ?? seeded.totalSeeded);
      const deletedDelta = seeded.totalSeeded - remaining;
      expect(deletedDelta, `Expected >= 100 duplicates deleted, got ${deletedDelta}`).toBeGreaterThanOrEqual(100);

      const serviceRoleKey = loadEnvKey('SUPABASE_SERVICE_ROLE_KEY');
      if (serviceRoleKey) {
        const svcHeaders = { apikey: serviceRoleKey, Authorization: `Bearer ${serviceRoleKey}`, Prefer: 'count=exact' };
        const liveRes = await fetch(
          `${SUPABASE_URL}/rest/v1/cards_static?deck_version_id=eq.${encodeURIComponent(deckId)}&deleted_at=is.null&select=id&limit=1`,
          { headers: svcHeaders },
        );
        const delRes = await fetch(
          `${SUPABASE_URL}/rest/v1/cards_static?deck_version_id=eq.${encodeURIComponent(deckId)}&deleted_at=not.is.null&select=id&limit=1`,
          { headers: svcHeaders },
        );
        const scanRowRes = await fetch(
          `${SUPABASE_URL}/rest/v1/deck_duplicate_scans_v1?deck_version_id=eq.${encodeURIComponent(deckId)}&select=deck_fingerprint`,
          { headers: svcHeaders },
        );
        const parseTotal = (h: string | null) => Number((h || '').split('/')[1] || '-1');
        expect(parseTotal(liveRes.headers.get('content-range'))).toBe(remaining);
        expect(parseTotal(delRes.headers.get('content-range'))).toBe(deletedDelta);
        const scanRows = (await scanRowRes.json()) as Array<{ deck_fingerprint?: string }>;
        expect(String(scanRows?.[0]?.deck_fingerprint || '')).toMatch(/^v3:/);
      }
      console.log(
        `[web-dups-e2e] Confirmed in Postgres: scanned ${scan?.cardCount}/${seeded.totalSeeded} (v3), deleted=${deletedDelta}, remaining=${remaining}, dismissedCount=${scan?.dismissedCount}.`,
      );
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
