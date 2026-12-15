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

async function grantPremiumEntitlement(firebaseUid: string, sbHeaders: Record<string, string>) {
  const proxySecret = loadEnvKey('E2E_GRANT_TEST_PREMIUM_SECRET');
  if (proxySecret) {
    const grantRes = await fetch(`${SUPABASE_URL}/functions/v1/e2e_grant_test_premium_v1`, {
      method: 'POST',
      headers: { ...sbHeaders, 'x-e2e-grant-secret': proxySecret },
      body: JSON.stringify({}),
    });
    if (!grantRes.ok) {
      throw new Error(`e2e_grant_test_premium_v1 failed (${grantRes.status}): ${await grantRes.text()}`);
    }
    return { revoke: async () => {} };
  }

  const rcKey = loadEnvKey('REVENUECAT_SECRET_API_KEY');
  if (!rcKey) throw new Error('Set E2E_GRANT_TEST_PREMIUM_SECRET or REVENUECAT_SECRET_API_KEY');
  const rcHeaders = { Authorization: `Bearer ${rcKey}`, Accept: 'application/json', 'Content-Type': 'application/json' };
  let projectId = loadEnvKey('REVENUECAT_PROJECT_ID');
  if (!projectId) {
    const pRes = await fetch('https://api.revenuecat.com/v2/projects', { headers: rcHeaders });
    const pData = (await pRes.json()) as { items?: Array<{ id?: string }> };
    projectId = pData.items?.[0]?.id || '';
    if (!pRes.ok || !projectId) throw new Error(`Could not resolve RevenueCat project id (${pRes.status})`);
  }
  const entitlementId = loadEnvKey('REVENUECAT_ENTITLEMENT_ID') || 'entl67c77c0e29';
  const customersUrl = `https://api.revenuecat.com/v2/projects/${encodeURIComponent(projectId)}/customers`;
  const customerUrl = `${customersUrl}/${encodeURIComponent(firebaseUid)}`;
  const expiresAt = Date.now() + 60 * 60 * 1000;

  let res = await fetch(`${customerUrl}/actions/grant_entitlement`, {
    method: 'POST',
    headers: rcHeaders,
    body: JSON.stringify({ entitlement_id: entitlementId, expires_at: expiresAt }),
  });
  if (res.status === 404) {
    await fetch(customersUrl, { method: 'POST', headers: rcHeaders, body: JSON.stringify({ id: firebaseUid }) });
    res = await fetch(`${customerUrl}/actions/grant_entitlement`, {
      method: 'POST',
      headers: rcHeaders,
      body: JSON.stringify({ entitlement_id: entitlementId, expires_at: expiresAt }),
    });
  }
  if (!res.ok) throw new Error(`RevenueCat grant_entitlement failed (${res.status}): ${await res.text()}`);
  return {
    revoke: async () => {
      await fetch(`${customerUrl}/actions/revoke_granted_entitlement`, {
        method: 'POST',
        headers: rcHeaders,
        body: JSON.stringify({ entitlement_id: entitlementId }),
      }).catch(() => {});
    },
  };
}

function localAnkiStudyDay(now = new Date()): string {
  const d = new Date(now.getTime());
  if (d.getHours() < 4) d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

async function createDisposablePremiumProdUser(requirePremium: boolean) {
  const email = `mopiq-e2e-day-web-${Date.now()}-${randomUUID().slice(0, 8)}@example.com`;
  const password = `Pw!${randomUUID()}a9`;
  const name = 'Premium Day Web';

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
      experience: 165,
      level: 4,
      secondsStudied: 600,
      daysUsingApp: 5,
      cardsStudied: 120,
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

  let revokeGrant = async () => {};
  if (requirePremium) {
    const grant = await grantPremiumEntitlement(fb.localId, sbHeaders);
    revokeGrant = grant.revoke;

    await expect
      .poll(
        async () => {
          const pRes = await fetch(`${SUPABASE_URL}/functions/v1/get_user_profile`, { method: 'GET', headers: sbHeaders });
          if (!pRes.ok) return false;
          const data = (await pRes.json()) as { has_paid_access?: boolean };
          return data.has_paid_access === true;
        },
        { timeout: 30_000, intervals: [1000, 1500, 2000] },
      )
      .toBe(true);

    const studyDay = localAnkiStudyDay();
    const qRes = await fetch(
      `${SUPABASE_URL}/functions/v1/free_study_quota?studyDay=${encodeURIComponent(studyDay)}`,
      { method: 'GET', headers: sbHeaders },
    );
    const qData = (await qRes.json()) as { unlimited?: boolean };
    expect(qData.unlimited, 'Premium user must have unlimited study quota').toBe(true);
  }

  return {
    email,
    password,
    firebaseUid: fb.localId,
    firebaseIdToken: fb.idToken,
    supabaseUid: session.supabase_uid,
    supabaseToken: session.access_token,
    sbHeaders,
    revokeGrant,
  };
}

async function seedStudyDayDeck(sbHeaders: Record<string, string>, cardCount: number) {
  const now = Date.now();
  const ankiDeckId = Math.floor(now);
  const deckFirebaseId = `01${randomUUID().replace(/-/g, '').toUpperCase().slice(0, 24)}`;
  const deckPayload = {
    id: deckFirebaseId,
    name: 'Premium Study Day Biology',
    topic: 'other',
    decks: { [String(ankiDeckId)]: { id: ankiDeckId, name: 'Premium Study Day Biology', desc: '', conf: 1 } },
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

  const facts: Array<[string, string]> = [
    ['Organelle that produces ATP', 'Mitochondria'],
    ['Stage where chromosomes align at the cell equator', 'Metaphase'],
    ['Organelle responsible for protein synthesis', 'Ribosome'],
    ['Molecule carrying genetic instructions', 'DNA'],
    ['Cell division producing two identical daughter cells', 'Mitosis'],
    ['Site of photosynthesis in plant cells', 'Chloroplast'],
    ['Semi-permeable barrier surrounding the cell', 'Plasma membrane'],
    ['Organelle that modifies and packages proteins', 'Golgi apparatus'],
    ['Digestive organelle containing hydrolytic enzymes', 'Lysosome'],
    ['Rigid cellulose layer around plant cells', 'Cell wall'],
    ['Messenger molecule transcribed from DNA', 'mRNA'],
    ['Protein catalyst that speeds up chemical reactions', 'Enzyme'],
    ['Fluid interior of the cell outside the nucleus', 'Cytoplasm'],
    ['Double-layered membrane housing genetic material', 'Nucleus'],
    ['Storage sac for water and nutrients in plant cells', 'Vacuole'],
    ['Diffusion of water across a semi-permeable membrane', 'Osmosis'],
  ];

  for (let i = 0; i < cardCount; i += 1) {
    const [q, a] = facts[i % facts.length];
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
        fields: [`Card ${i + 1}: ${q}`, a],
        subdeckId: ankiDeckId,
        position: i + 1,
        hasAudio: false,
        tags: [],
        templateIndex: 0,
        updatedAt: new Date().toISOString(),
      }),
    });
    if (!cRes.ok) throw new Error(`save_owned_card #${i + 1} failed (${cRes.status}): ${await cRes.text()}`);
  }

  return { deckId };
}

test.describe.configure({ mode: 'serial' });
test.setTimeout(240_000);

test('Prod Premium Full Study Day -> Daily Goal Achieved -> Session Complete (Web)', async ({ page }, testInfo) => {
  test.skip(
    process.env.E2E_PREMIUM_STUDY_DAY_PROD !== '1' && process.env.E2E_RELEASE_PROD !== '1',
    'Production premium study day E2E only; run with E2E_PREMIUM_STUDY_DAY_PROD=1.',
  );

  const CARD_COUNT = Math.max(1, Number(process.env.MOPIQ_E2E_CARD_COUNT || '16'));
  const REQUIRE_PREMIUM = CARD_COUNT > 12;
  const MIN_REVIEWS = CARD_COUNT * 2;
  const MIN_CHECKPOINTS = Math.floor((MIN_REVIEWS - 1) / 10);
  const user = await createDisposablePremiumProdUser(REQUIRE_PREMIUM);
  let deckId = '';

  try {
    const seeded = await seedStudyDayDeck(user.sbHeaders, CARD_COUNT);
    deckId = seeded.deckId;

    await page.addInitScript(({ fbUid, sbUid }) => {
      localStorage.setItem('mopiq-language', 'en');
      localStorage.setItem('mopiq-theme', 'light');
      localStorage.setItem('mopiq-analytics-consent', 'denied');
      localStorage.setItem(`mopiq.studyTutorial.${fbUid}`, 'complete');
      localStorage.setItem(`mopiq.studyTutorial.${sbUid}`, 'complete');
    }, { fbUid: user.firebaseUid, sbUid: user.supabaseUid });

    await test.step('1. Sign in as Premium user and start Study smarter', async () => {
      await page.goto('/login');
      await page.locator('input[type="email"]').fill(user.email);
      await page.locator('input[type="password"]').fill(user.password);
      await page.locator('form button[type="submit"]').click();
      await expect(page).toHaveURL(/\/decks/, { timeout: 30_000 });

      await page.goto(`/decks/${deckId}`);
      await expect(page.getByRole('heading', { name: 'Premium Study Day Biology' })).toBeVisible({ timeout: 20_000 });
      await page.getByRole('button', { name: /^Study$/i }).click();
      const modeDialog = page.getByRole('dialog');
      await expect(modeDialog).toBeVisible({ timeout: 10_000 });
      await modeDialog.locator('button.option-wrap', { hasText: /Study smarter|Study/i }).first().click();
      await expect(page).toHaveURL(new RegExp(`/decks/${deckId}/study`), { timeout: 20_000 });
      await expect(page.locator('iframe.card-frame')).toBeVisible({ timeout: 20_000 });
    });

    await test.step('2. Study all 16 cards (32 Good reviews, crossing 30-card free cap & checkpoints) until Daily Goal Achieved', async () => {
      let graded = 0;
      let checkpointsDismissed = 0;
      const goalModal = page.getByTestId('goal-reached-modal');

      for (let step = 0; step < 120; step += 1) {
        if (await goalModal.isVisible()) break;

        // Ensure Premium user is NEVER blocked by the free daily limit sheet.
        await expect(page.locator('.limit-root')).toBeHidden();

        // Hold briefly on each 10-card Study Checkpoint sheet so it is clearly visible in recordings.
        const checkpointRoot = page.locator('.checkpoint-root');
        if (await checkpointRoot.isVisible().catch(() => false)) {
          const checkpointContinue = checkpointRoot.locator('.checkpoint-actions button.mopiq-btn:not(.secondary)').first();
          checkpointsDismissed += 1;
          await page.waitForTimeout(1800);
          await checkpointContinue.click();
          await expect(checkpointRoot).toBeHidden({ timeout: 5_000 });
          continue;
        }

        const showAnswer = page.getByRole('button', { name: /Show answer/i });
        if (await showAnswer.isVisible().catch(() => false)) {
          await showAnswer.click();
          await page.locator('button.grade.good').click();
          graded += 1;
          await page.waitForTimeout(260);
          continue;
        }

        // Wait briefly for either next card, checkpoint, or Daily Goal Achieved modal.
        await page.waitForTimeout(300);
      }

      expect(graded, `User must grade >= ${MIN_REVIEWS} reviews across the study day`).toBeGreaterThanOrEqual(MIN_REVIEWS);
      expect(checkpointsDismissed, `Should pass through >= ${MIN_CHECKPOINTS} study checkpoints`).toBeGreaterThanOrEqual(MIN_CHECKPOINTS);
      await expect(goalModal, 'Daily goal achieved modal must appear on day completion').toBeVisible({ timeout: 15_000 });
      await expect(goalModal).toContainText('Daily goal achieved');
      await expect(goalModal).toContainText('Memory locked in');
      await expect(goalModal).toContainText('+15 EXP');
      await expect(page.getByTestId('goal-reached-cards')).toContainText(String(CARD_COUNT));
      // Linger so the full ring fill, trophy float, and confetti shower are captured cleanly.
      await page.waitForTimeout(4500);
      await testInfo.attach('web-prod-daily-goal-achieved', { body: await page.screenshot(), contentType: 'image/png' });
    });

    await test.step('3. Claim bonus -> reach Session complete & verify Supabase persistence', async () => {
      await page.getByTestId('goal-reached-claim').click();
      await expect(page.getByTestId('goal-reached-modal')).toBeHidden({ timeout: 15_000 });
      const resultsScreen = page.getByTestId('study-results');
      await expect(resultsScreen).toBeVisible({ timeout: 15_000 });
      await expect(resultsScreen).toContainText(/Session complete/i);
      await expect(resultsScreen).toContainText(/Daily goal cleared/i);
      await expect(page.getByTestId('study-results-streak')).toBeVisible({ timeout: 15_000 });
      await page.waitForTimeout(3000);
      await testInfo.attach('web-prod-session-complete', { body: await page.screenshot(), contentType: 'image/png' });

      // Verify profile-sync persisted +15 EXP (165 -> 180) and last_daily_bonus_claimed in prod Supabase.
      await expect
        .poll(
          async () => {
            const pRes = await fetch(`${SUPABASE_URL}/functions/v1/get_user_profile`, {
              method: 'GET',
              headers: user.sbHeaders,
            });
            if (!pRes.ok) return null;
            const data = (await pRes.json()) as {
              profile?: { experience?: number; last_daily_bonus_claimed?: string | null };
            };
            return {
              experience: data.profile?.experience ?? 0,
              claimed: Boolean(data.profile?.last_daily_bonus_claimed),
            };
          },
          { timeout: 20_000, intervals: [500, 1000, 1500] },
        )
        .toEqual({ experience: 180, claimed: true });
    });
  } finally {
    await user.revokeGrant().catch(() => {});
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
