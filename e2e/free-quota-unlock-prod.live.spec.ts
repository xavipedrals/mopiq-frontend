import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const DEFAULT_SUPPORT_ENV_PATH = '/Users/xavierpedralscamprubi/iosProjects/mopiq/customScripts/mopiq_support_tools/.env';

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

function loadE2eGrantSecret(): string {
  if (process.env.E2E_GRANT_TEST_PREMIUM_SECRET_FILE?.trim()) {
    return readFileSync(process.env.E2E_GRANT_TEST_PREMIUM_SECRET_FILE.trim(), 'utf8').trim();
  }
  if (process.env.E2E_GRANT_TEST_PREMIUM_SECRET?.trim()) {
    return process.env.E2E_GRANT_TEST_PREMIUM_SECRET.trim();
  }
  const envPath = process.env.MOPIQ_SUPPORT_ENV_PATH || DEFAULT_SUPPORT_ENV_PATH;
  if (existsSync(envPath)) {
    for (const raw of readFileSync(envPath, 'utf8').split('\n')) {
      const line = raw.trim();
      if (!line || line.startsWith('#') || !line.includes('=')) continue;
      const idx = line.indexOf('=');
      if (line.slice(0, idx).trim() === 'E2E_GRANT_TEST_PREMIUM_SECRET') {
        return line.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
      }
    }
  }
  throw new Error('Set E2E_GRANT_TEST_PREMIUM_SECRET (or E2E_GRANT_TEST_PREMIUM_SECRET_FILE) to call e2e_grant_test_premium_v1');
}

function localAnkiStudyDay(now = new Date()): string {
  const d = new Date(now.getTime());
  if (d.getHours() < 4) d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

async function createDisposableProdUser() {
  const email = `mopiq-quota-web-${Date.now()}-${randomUUID().slice(0, 8)}@example.com`;
  const password = `Pw!${randomUUID()}a9`;
  const name = 'Quota Unlock E2E';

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

  // Mark onboarding complete & seed display_profiles row (same contract as onboardingApi.js).
  const metaRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: 'PUT',
    headers: sbHeaders,
    body: JSON.stringify({ data: { mopiq_onboarding_completed: true, name } }),
  });
  if (!metaRes.ok) {
    throw new Error(`Failed to mark onboarding completed (${metaRes.status})`);
  }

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

  const profileRes = await fetch(`${SUPABASE_URL}/functions/v1/get_user_profile`, {
    method: 'GET',
    headers: sbHeaders,
  });
  if (!profileRes.ok) {
    throw new Error(`get_user_profile failed (${profileRes.status}): ${await profileRes.text()}`);
  }
  const profile = (await profileRes.json()) as { has_paid_access?: boolean };
  expect(profile.has_paid_access, 'Fresh disposable user must start as Free').toBe(false);

  return {
    email,
    password,
    name,
    firebaseUid: fb.localId,
    firebaseIdToken: fb.idToken,
    supabaseUid: session.supabase_uid,
    supabaseToken: session.access_token,
  };
}

async function seedProdDeckAndQuota(supabaseToken: string, cardCount: number, initialQuotaUsed: number) {
  const sbHeaders = {
    Authorization: `Bearer ${supabaseToken}`,
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };

  const now = Date.now();
  const ankiDeckId = Math.floor(now);
  const deckFirebaseId = `01${randomUUID().replace(/-/g, '').toUpperCase().slice(0, 24)}`;
  const deckPayload = {
    id: deckFirebaseId,
    name: 'Quota Unlock Biology',
    topic: 'other',
    decks: {
      [String(ankiDeckId)]: { id: ankiDeckId, name: 'Quota Unlock Biology', desc: '', conf: 1 },
    },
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
        {
          id: 1,
          entity: 'deck',
          operation: 'create',
          record_id: deckFirebaseId,
          payload: JSON.stringify(deckPayload),
        },
      ],
    }),
  });
  const createBody = (await createRes.json()) as { results?: Array<{ status?: string; data?: { deckId?: string } }> };
  const deckId = createBody.results?.[0]?.data?.deckId;
  if (!createRes.ok || !deckId) {
    throw new Error(`Could not create prod deck (${createRes.status}): ${JSON.stringify(createBody).slice(0, 300)}`);
  }

  const facts: Array<[string, string]> = [
    ['Organelle that produces ATP', 'Mitochondria'],
    ['Stage where chromosomes align at the cell equator', 'Metaphase'],
    ['Organelle responsible for protein synthesis', 'Ribosome'],
    ['Molecule carrying genetic instructions', 'DNA'],
    ['Process of cell division producing two identical cells', 'Mitosis'],
    ['Site of photosynthesis in plant cells', 'Chloroplast'],
    ['Semi-permeable barrier surrounding the cell', 'Plasma membrane'],
    ['Organelle that modifies and packages proteins', 'Golgi apparatus'],
    ['Digestive organelle containing hydrolytic enzymes', 'Lysosome'],
    ['Rigid outer layer of plant cells made of cellulose', 'Cell wall'],
  ];

  for (let i = 0; i < cardCount; i += 1) {
    const [q, a] = facts[i % facts.length];
    const cardId = randomUUID();
    const noteId = randomUUID();
    const cardRes = await fetch(`${SUPABASE_URL}/functions/v1/save_owned_card`, {
      method: 'POST',
      headers: sbHeaders,
      body: JSON.stringify({
        deckVersionId: deckId,
        cardId,
        noteId,
        noteGuid: noteId,
        fields: [`Card ${i + 1}: ${q}`, a],
        subdeckId: ankiDeckId,
        position: i + 1,
        hasAudio: false,
        tags: [],
        templateIndex: 0,
        updatedAt: new Date().toISOString(),
      }),
    });
    if (!cardRes.ok) {
      throw new Error(`save_owned_card #${i + 1} failed (${cardRes.status}): ${await cardRes.text()}`);
    }
  }

  const studyDay = localAnkiStudyDay();
  let remaining = initialQuotaUsed;
  let lastQuota: { used?: number; limit?: number; unlimited?: boolean } = {};
  while (remaining > 0) {
    const delta = Math.min(10, remaining);
    const qRes = await fetch(`${SUPABASE_URL}/functions/v1/free_study_quota`, {
      method: 'POST',
      headers: sbHeaders,
      body: JSON.stringify({ studyDay, delta }),
    });
    lastQuota = (await qRes.json()) as { used?: number; limit?: number; unlimited?: boolean };
    if (!qRes.ok) {
      throw new Error(`free_study_quota increment failed (${qRes.status}): ${JSON.stringify(lastQuota)}`);
    }
    remaining -= delta;
  }
  expect(lastQuota.used).toBe(initialQuotaUsed);
  expect(lastQuota.unlimited).toBe(false);

  return { deckId, deckFirebaseId, studyDay };
}

async function grantTestPremiumViaProxy(proxySecret: string, supabaseToken: string) {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/e2e_grant_test_premium_v1`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${supabaseToken}`,
      apikey: SUPABASE_ANON_KEY,
      'x-e2e-grant-secret': proxySecret,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  });
  if (!res.ok) {
    throw new Error(`e2e_grant_test_premium_v1 failed (${res.status}): ${await res.text()}`);
  }
}

test.describe.configure({ mode: 'serial' });
test.setTimeout(180_000);

test('Prod Free Quota -> RevenueCat Webhook Premium -> Continued Study Unlock (Web)', async ({ page }, testInfo) => {
  test.skip(
    process.env.E2E_QUOTA_UNLOCK_PROD !== '1' && process.env.E2E_RELEASE_PROD !== '1',
    'Production quota unlock E2E only; run with E2E_QUOTA_UNLOCK_PROD=1.',
  );

  const proxySecret = loadE2eGrantSecret();
  const user = await createDisposableProdUser();
  let deckId = '';

  const sbHeaders = {
    Authorization: `Bearer ${user.supabaseToken}`,
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };

  try {
    const seeded = await seedProdDeckAndQuota(user.supabaseToken, 10, 28);
    deckId = seeded.deckId;

    await page.addInitScript(({ fbUid, sbUid }) => {
      localStorage.setItem('mopiq-language', 'en');
      localStorage.setItem('mopiq-theme', 'light');
      localStorage.setItem('mopiq-analytics-consent', 'denied');
      localStorage.setItem(`mopiq.studyTutorial.${fbUid}`, 'complete');
      localStorage.setItem(`mopiq.studyTutorial.${sbUid}`, 'complete');
    }, { fbUid: user.firebaseUid, sbUid: user.supabaseUid });

    await test.step('1. Sign in as disposable Free prod user and open deck study', async () => {
      await page.goto('/login');
      await page.locator('input[type="email"]').fill(user.email);
      await page.locator('input[type="password"]').fill(user.password);
      await page.locator('form button[type="submit"]').click();
      await expect(page).toHaveURL(/\/decks/, { timeout: 30_000 });
      await page.goto(`/decks/${deckId}`);
      await expect(page.getByRole('heading', { name: 'Quota Unlock Biology' })).toBeVisible({ timeout: 20_000 });
      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(600);

      await page.getByRole('button', { name: /^Study$/i }).click();
      const modeDialog = page.getByRole('dialog');
      await expect(modeDialog).toBeVisible({ timeout: 10_000 });
      await modeDialog.locator('button.option-wrap', { hasText: /Study smarter|Study/i }).first().click();
      await expect(page).toHaveURL(new RegExp(`/decks/${deckId}/study`), { timeout: 20_000 });
    });

    await test.step('2. Grade Card 1 (28->29) and Card 2 (29->30) -> verify Free daily limit blocks study', async () => {
      const studyFrame = page.locator('iframe.card-frame');
      await expect(studyFrame).toBeVisible({ timeout: 20_000 });
      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(700);

      // Card 1 (28 -> 29): allowed
      await page.getByRole('button', { name: /Show answer/i }).click();
      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(500);
      const syncCard1 = page.waitForResponse(
        (res) => res.url().includes('/functions/v1/bulk_sync') && res.ok(),
        { timeout: 20_000 },
      );
      await page.locator('button.grade.good').click();
      await syncCard1;
      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(600);

      // Card 2 (29 -> 30): triggers free daily limit modal mid-session
      await expect(page.getByRole('button', { name: /Show answer/i })).toBeVisible({ timeout: 15_000 });
      await page.getByRole('button', { name: /Show answer/i }).click();
      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(500);
      const syncCard2 = page.waitForResponse(
        (res) => res.url().includes('/functions/v1/bulk_sync') && res.ok(),
        { timeout: 20_000 },
      );
      await page.locator('button.grade.good').click();
      await syncCard2;

      const limitDialog = page.locator('.limit-root');
      await expect(limitDialog).toBeVisible({ timeout: 15_000 });
      await expect(limitDialog).toContainText('30');
      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(1400);
      await testInfo.attach('web-prod-quota-blocked', { body: await page.screenshot(), contentType: 'image/png' });

      // Prove dismissing and re-entering without upgrading stays blocked.
      await limitDialog.locator('button.limit-later').click();
      await expect(page).toHaveURL(new RegExp(`/decks/${deckId}(?:\\?.*)?$`), { timeout: 15_000 });
      await page.goto(`/decks/${deckId}/study`);
      await expect(page.locator('.limit-root')).toBeVisible({ timeout: 15_000 });
      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(900);
    });

    await test.step('3. Grant anki_premium via scoped proxy and wait for prod revenuecat_webhook -> Supabase sync', async () => {
      await grantTestPremiumViaProxy(proxySecret, user.supabaseToken);

      await expect
        .poll(
          async () => {
            const pRes = await fetch(`${SUPABASE_URL}/functions/v1/get_user_profile`, {
              method: 'GET',
              headers: sbHeaders,
            });
            if (!pRes.ok) return false;
            const data = (await pRes.json()) as { has_paid_access?: boolean };
            return data.has_paid_access === true;
          },
          { timeout: 30_000, intervals: [1000, 1500, 2000] },
        )
        .toBe(true);

      const qRes = await fetch(
        `${SUPABASE_URL}/functions/v1/free_study_quota?studyDay=${encodeURIComponent(seeded.studyDay)}`,
        { method: 'GET', headers: sbHeaders },
      );
      const qData = (await qRes.json()) as { unlimited?: boolean };
      expect(qData.unlimited, 'Prod free_study_quota must return unlimited=true after webhook').toBe(true);
    });

    await test.step('4. Refresh study session and study 5 more cards past the 30-card limit', async () => {
      await page.reload();
      await expect(page.locator('.limit-root')).toBeHidden({ timeout: 15_000 });
      const studyFrame = page.locator('iframe.card-frame');
      await expect(studyFrame).toBeVisible({ timeout: 20_000 });

      for (let i = 0; i < 5; i += 1) {
        if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(450);
        await expect(page.getByRole('button', { name: /Show answer/i })).toBeVisible({ timeout: 15_000 });
        await page.getByRole('button', { name: /Show answer/i }).click();
        if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(400);
        const syncPromise = page.waitForResponse(
          (res) => res.url().includes('/functions/v1/bulk_sync') && res.ok(),
          { timeout: 20_000 },
        );
        await page.locator('button.grade.good').click();
        await syncPromise;
      }
      await expect(page.locator('.limit-root')).toBeHidden();
      if (process.env.E2E_VIDEO === '1') await page.waitForTimeout(1000);
      await testInfo.attach('web-prod-quota-unlocked', { body: await page.screenshot(), contentType: 'image/png' });

      // Confirm >= 7 total reviews persisted on prod Supabase (2 before limit + 5 after unlock).
      const histRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_deck_answer_histogram`, {
        method: 'POST',
        headers: sbHeaders,
        body: JSON.stringify({ p_deck_id: deckId }),
      });
      const histRows = (await histRes.json()) as Array<{ total?: number }>;
      const totalReviews = Number(Array.isArray(histRows) ? histRows[0]?.total : (histRows as { total?: number })?.total) || 0;
      expect(totalReviews, 'All 7 reviews (2 pre-limit + 5 post-unlock) must persist on prod').toBeGreaterThanOrEqual(7);
    });
  } finally {
    if (deckId) {
      await fetch(`${SUPABASE_URL}/functions/v1/bulk_sync`, {
        method: 'POST',
        headers: sbHeaders,
        body: JSON.stringify({
          operations: [
            {
              id: 1,
              entity: 'deck',
              operation: 'delete',
              deck_id: deckId,
              record_id: deckId,
              payload: '{}',
            },
          ],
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
      headers: sbHeaders,
    }).catch(() => {});
  }
});
