import { createHash } from 'node:crypto';
import { closeSync, mkdtempSync, openSync, rmSync, writeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, expect, type Page, type Route } from '@playwright/test';

const FIREBASE_UID = 'fb-e2e-premium-over3gb';
const SUPABASE_UID = '00000000-0000-4000-8000-00000000e39b';
const THREE_GB = 3 * 1024 * 1024 * 1024;
const OVER_3GB_BYTES = Math.round(4.2 * 1024 * 1024 * 1024); // 4,509,715,660 bytes (4.2 GB)
const CHUNK_BYTES = 65_536;
const OVERSIZED_FILE_NAME = 'Comprehensive_Anatomy_Atlas_4_2GB.apkg';

test.use({
  viewport: { width: 1280, height: 800 },
  video: { mode: 'on', size: { width: 1280, height: 800 } },
  reducedMotion: 'no-preference',
});

function makeJwt(payload: Record<string, unknown>): string {
  const b64 = (obj: Record<string, unknown>) =>
    Buffer.from(JSON.stringify(obj)).toString('base64url');
  const sig = Buffer.from('e2e-mock-signature-32bytes-ok!!').toString('base64url');
  return `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(payload)}.${sig}`;
}

/**
 * Creates a sparse 4.2 GB file with deterministic head, middle, and tail 64 KiB blocks
 * (~192 KiB actual disk usage) and returns its path plus the expected `sha256_sample_v1` hash.
 */
function createSparseOver3GbFixture(): { dir: string; filePath: string; expectedHash: string } {
  const dir = mkdtempSync(join(tmpdir(), 'mopiq-over-3gb-web-'));
  const filePath = join(dir, OVERSIZED_FILE_NAME);
  const head = Buffer.alloc(CHUNK_BYTES);
  const mid = Buffer.alloc(CHUNK_BYTES);
  const tail = Buffer.alloc(CHUNK_BYTES);
  for (let i = 0; i < CHUNK_BYTES; i += 1) {
    head[i] = (i * 31 + 7) & 0xff;
    mid[i] = (i * 17 + 43) & 0xff;
    tail[i] = (i * 13 + 97) & 0xff;
  }
  const midOffset = Math.floor((OVER_3GB_BYTES - CHUNK_BYTES) / 2);
  const tailOffset = OVER_3GB_BYTES - CHUNK_BYTES;

  const fd = openSync(filePath, 'w');
  try {
    writeSync(fd, head, 0, CHUNK_BYTES, 0);
    writeSync(fd, mid, 0, CHUNK_BYTES, midOffset);
    writeSync(fd, tail, 0, CHUNK_BYTES, tailOffset);
  } finally {
    closeSync(fd);
  }

  const hash = createHash('sha256');
  hash.update(`mopiq-apkg-fp-v1:${OVER_3GB_BYTES}:`);
  hash.update(head);
  hash.update(mid);
  hash.update(tail);
  return { dir, filePath, expectedHash: hash.digest('hex') };
}

interface LimitEventPayload {
  p_platform: string;
  p_file_name: string;
  p_file_size_bytes: number;
  p_content_hash: string | null;
  p_hash_algorithm: string | null;
  p_limit_kind: string;
  p_card_count: number | null;
  p_max_bytes: number | null;
  p_max_cards: number | null;
}

async function setupPremiumWebApp(page: Page) {
  const loggedEvents: LimitEventPayload[] = [];
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const firebaseIdToken = makeJwt({ sub: FIREBASE_UID, user_id: FIREBASE_UID, email: 'plus-e2e@mopiq.test', exp });
  const supabaseAccessToken = makeJwt({
    sub: SUPABASE_UID,
    aud: 'authenticated',
    role: 'authenticated',
    email: 'plus-e2e@mopiq.test',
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
        email: 'plus-e2e@mopiq.test',
        displayName: 'Mopiq Plus User',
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
          email: 'plus-e2e@mopiq.test',
          displayName: 'Mopiq Plus User',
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
        email: 'plus-e2e@mopiq.test',
        app_metadata: { firebase_uid: FIREBASE_UID },
        user_metadata: { firebase_uid: FIREBASE_UID, name: 'Mopiq Plus User' },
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
          email: 'plus-e2e@mopiq.test',
          app_metadata: { firebase_uid: FIREBASE_UID },
          user_metadata: { firebase_uid: FIREBASE_UID },
        },
      });
    }

    if (path.endsWith('/functions/v1/get_user_profile')) {
      return fulfillJson(route, {
        userId: SUPABASE_UID,
        firebaseId: FIREBASE_UID,
        email: 'plus-e2e@mopiq.test',
        has_paid_access: true,
        can_manage_subscription: true,
        profile: {
          user_id: SUPABASE_UID,
          name: 'Mopiq Plus User',
          onboarding_completed: true,
          is_premium: true,
          has_paid_access: true,
        },
      });
    }

    if (path.endsWith('/rest/v1/rpc/get_anki_import_limits_v1')) {
      return fulfillJson(route, {
        free: {
          max_apkg_bytes: 500 * 1024 * 1024,
          max_cards_per_deck: 2000,
          max_media_files: 1000,
        },
        premium: {
          max_apkg_bytes: THREE_GB,
          max_cards_per_deck: 25000,
          max_media_files: 20000,
        },
      });
    }

    if (path.endsWith('/rest/v1/rpc/log_apkg_import_limit_event_v1')) {
      const payload = req.postDataJSON() as LimitEventPayload;
      loggedEvents.push(payload);
      return fulfillJson(route, true);
    }

    if (path.endsWith('/rest/v1/rpc/get_user_deck_list_with_meta')) {
      return fulfillJson(route, [{
        deck_id: '00000000-0000-4000-8000-00000000dec1',
        name: 'Spanish Core Vocabulary',
        topic: 'languages',
        card_count: 120,
        creator_id: SUPABASE_UID,
        content_mode_2: 'postgres',
        extra_config: { newCardsPerDay: 20, maxReviewsPerDay: 200, displayNewCardsInOrder: true },
        stats_available: true,
        new_remaining_today: 20,
        review_due_today: 12,
        cards_for_today: 32,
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
  await page.locator('input[type="email"]').fill('plus-e2e@mopiq.test');
  await page.locator('input[type="password"]').fill('Password123!');
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/decks/, { timeout: 20_000 });
  return { loggedEvents };
}

test('Premium user importing a >3GB deck sees hard-limit error, split-deck tips, and logs content-hashed event', async ({ page }) => {
  const fixture = createSparseOver3GbFixture();
  try {
    const { loggedEvents } = await setupPremiumWebApp(page);
    await expect(page.getByText('Spanish Core Vocabulary')).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(700);

    // 1. Open Add deck -> Magic Import -> Anki
    await page.getByRole('button', { name: /Add a deck/i }).click();
    await page.waitForTimeout(600);
    await page.locator('button.option.magic').click();
    await page.waitForTimeout(600);
    await page.locator('button.magic-row').filter({ hasText: /^Anki$/i }).click();

    // Confirm Premium 3 GB limit is active on the pick screen.
    const dropHint = page.locator('.drop-hint');
    await expect(dropHint).toContainText('3 GB', { timeout: 10_000 });
    await page.waitForTimeout(800);

    // 2. Select the 4.2 GB sparse .apkg file
    await page.locator('.file-drop input[type="file"]').setInputFiles(fixture.filePath);

    // 3. Verify the dedicated hard-limit error UI renders cleanly without mentioning Anki
    const progress = page.locator('.anki-progress');
    await expect(progress).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('.sheet-status-pill')).toContainText('Limit exceeded');
    await expect(progress.locator('.ap-title')).toHaveText('Deck exceeds the 3 GB limit');
    await expect(progress.locator('.ap-subtitle')).toContainText('Split this deck into multiple smaller decks');
    await expect(progress.locator('.file-chip')).toContainText(OVERSIZED_FILE_NAME);
    await expect(progress.locator('.hl-metric')).toHaveText('4.2 GB');
    await expect(progress.locator('.hl-over-pill')).toHaveText('1.2 GB over limit');
    await expect(progress.locator('.hl-max-label')).toHaveText('Max · 3 GB');
    await expect(progress.locator('.hard-limit-card')).toContainText('Split into multiple decks:');
    await expect(progress.locator('.hard-limit-card')).toContainText('Trim heavy media:');
    await expect(progress.locator('.cta-plus')).toHaveCount(0);

    const cardAndHeaderText = [
      (await progress.locator('.ap-title').textContent()) || '',
      (await progress.locator('.ap-subtitle').textContent()) || '',
      (await progress.locator('.hard-limit-card').textContent()) || '',
    ].join(' ');
    expect(cardAndHeaderText).not.toMatch(/anki/i);

    // 4. Verify the telemetry RPC fired with filename, exact byte size, and sha256_sample_v1 hash
    await expect.poll(() => loggedEvents.length, { timeout: 10_000 }).toBe(1);
    expect(loggedEvents[0]).toEqual({
      p_platform: 'web',
      p_file_name: OVERSIZED_FILE_NAME,
      p_file_size_bytes: OVER_3GB_BYTES,
      p_content_hash: fixture.expectedHash,
      p_hash_algorithm: 'sha256_sample_v1',
      p_limit_kind: 'file_size',
      p_card_count: null,
      p_max_bytes: THREE_GB,
      p_max_cards: 25000,
    });

    // Pause briefly on the error screen so viewers can read the full UI on the recording
    await page.waitForTimeout(2200);

    // 5. Tap "Choose another file" and verify clean return to the file picker
    await progress.getByRole('button', { name: 'Choose another file' }).click();
    await expect(page.locator('.file-drop')).toBeVisible({ timeout: 10_000 });
    await page.waitForTimeout(900);
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true });
  }
});
