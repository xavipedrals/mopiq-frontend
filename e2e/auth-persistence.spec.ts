import { test, expect } from '@playwright/test';

const FIREBASE_API_KEY = 'AIzaSyDOZJJ4okDK--j4iZHzx750S6rCt8BQ0mc';
const FIREBASE_LOCAL_AUTH_KEY = `firebase:authUser:${FIREBASE_API_KEY}:[DEFAULT]`;
const SUPABASE_STORAGE_KEY = 'mopiq-supabase-auth';

function createSyntheticJwt(payload: Record<string, unknown>): string {
  const encode = (obj: Record<string, unknown>) =>
    Buffer.from(JSON.stringify(obj)).toString('base64url');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.synthetic-signature`;
}

async function mockAuthBackends(
  page: import('@playwright/test').Page,
  {
    firebaseUid,
    supabaseUid,
    email,
    displayName,
    supabaseAccessToken,
  }: {
    firebaseUid: string;
    supabaseUid: string;
    email: string;
    displayName: string;
    supabaseAccessToken: string;
  },
) {
  await page.route('**/*identitytoolkit.googleapis.com/v1/accounts:lookup**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      kind: 'identitytoolkit#GetAccountInfoResponse',
      users: [
        {
          localId: firebaseUid,
          email,
          emailVerified: true,
          displayName,
          providerUserInfo: [
            {
              providerId: 'password',
              email,
              federatedId: email,
              rawId: email,
              displayName,
            },
          ],
          validSince: String(Math.floor(Date.now() / 1000) - 3600),
          lastLoginAt: String(Date.now() - 60_000),
          createdAt: String(Date.now() - 86_400_000),
        },
      ],
    }),
  }));
  await page.route('**/*identitytoolkit.googleapis.com/v1/accounts:signInWithPassword**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      kind: 'identitytoolkit#VerifyPasswordResponse',
      localId: firebaseUid,
      email,
      displayName,
      idToken: createSyntheticJwt({ sub: firebaseUid, exp: Math.floor(Date.now() / 1000) + 3600 }),
      registered: true,
      refreshToken: 'synthetic-firebase-refresh-token',
      expiresIn: '3600',
    }),
  }));
  await page.route('**/*securetoken.googleapis.com/**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      access_token: createSyntheticJwt({ sub: firebaseUid, exp: Math.floor(Date.now() / 1000) + 3600 }),
      expires_in: '3600',
      token_type: 'Bearer',
      refresh_token: 'synthetic-firebase-refresh-token',
      id_token: createSyntheticJwt({ sub: firebaseUid, exp: Math.floor(Date.now() / 1000) + 3600 }),
      user_id: firebaseUid,
      project_id: 'anki-e894e',
    }),
  }));
  await page.route('**/*cloudfunctions.net/**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ result: {} }),
  }));
  await page.route('**/*cloudfunctions.net/getSupabaseTokensV1**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      result: {
        access_token: supabaseAccessToken,
        refresh_token: 'synthetic-supabase-refresh-token',
        supabase_uid: supabaseUid,
      },
    }),
  }));
  await page.route('**/functions/v1/**', (route) => {
    const url = route.request().url();
    if (url.includes('get_user_profile')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: supabaseUid,
          name: displayName,
          email,
          has_paid_access: false,
          daily_goal: 20,
          language: 'en',
        }),
      });
    }
    if (url.includes('list_owned_decks') || url.includes('get_library_snapshot')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ decks: [], folders: [], version: 1 }),
      });
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true }),
    });
  });
  await page.route('**/*supabase.co/**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({}),
  }));
  await page.route('**/*supabase.co/auth/v1/user**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      id: supabaseUid,
      aud: 'authenticated',
      role: 'authenticated',
      email,
      app_metadata: { firebase_uid: firebaseUid },
      user_metadata: {
        firebase_uid: firebaseUid,
        mopiq_onboarding_completed: true,
      },
    }),
  }));
  await page.route('**/*supabase.co/auth/v1/token**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      access_token: supabaseAccessToken,
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      refresh_token: 'synthetic-supabase-refresh-token',
      user: {
        id: supabaseUid,
        aud: 'authenticated',
        role: 'authenticated',
        email,
        app_metadata: { firebase_uid: firebaseUid },
        user_metadata: {
          firebase_uid: firebaseUid,
          mopiq_onboarding_completed: true,
        },
      },
    }),
  }));
}

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => {
    localStorage.setItem('mopiq-language', 'en');
    localStorage.setItem('mopiq-analytics-consent', 'denied');
  });
});

test('MOPIQ-WEB-4/6/7/F: anonymous visitors on / and /shared/ never open firebaseLocalStorageDb and emit zero unhandled rejections', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.addInitScript(() => {
    const win = window as unknown as {
      __idbOpenNames: string[];
      __unhandledRejections: string[];
    };
    win.__idbOpenNames = [];
    win.__unhandledRejections = [];
    window.addEventListener('unhandledrejection', (event) => {
      win.__unhandledRejections.push(String(event.reason));
    });
    if (window.indexedDB) {
      window.indexedDB.open = ((name: string) => {
        win.__idbOpenNames.push(String(name));
        // Simulate Safari/WebKit IndexedDB server loss if anything opens IDB.
        throw new DOMException(
          'Connection to Indexed Database server lost. Refresh the page to try again',
          'UnknownError',
        );
      }) as IDBFactory['open'];
    }
  });

  await page.goto('/');
  await page.waitForTimeout(1300); // > Firebase's 800ms IndexedDB polling interval

  await page.goto('/shared/');
  await page.waitForTimeout(1300);

  const telemetry = await page.evaluate(() => {
    const win = window as unknown as {
      __idbOpenNames: string[];
      __unhandledRejections: string[];
    };
    return {
      idbOpenNames: win.__idbOpenNames,
      unhandledRejections: win.__unhandledRejections,
    };
  });

  expect(telemetry.idbOpenNames.filter((n) => n === 'firebaseLocalStorageDb')).toEqual([]);
  expect(telemetry.unhandledRejections).toEqual([]);
  expect(pageErrors).toEqual([]);

  // Confirm auth UI still works normally.
  await page.goto('/');
  await page.getByRole('button', { name: 'Sign in', exact: true }).first().click();
  await expect(page.getByRole('dialog', { name: 'Log in', exact: true })).toBeVisible();
});

test('MOPIQ-WEB-5: environments without indexedDB initialize Firebase Auth cleanly without ReferenceError', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.addInitScript((storageKey) => {
    const win = window as unknown as { __unhandledRejections: string[] };
    win.__unhandledRejections = [];
    window.addEventListener('unhandledrejection', (event) => {
      win.__unhandledRejections.push(String(event.reason));
    });
    // Even if a prior Supabase session exists, absence of indexedDB must never throw.
    localStorage.setItem(storageKey, JSON.stringify({ access_token: 'stale-token' }));
    Object.defineProperty(window, 'indexedDB', {
      configurable: true,
      get: () => undefined,
    });
  }, SUPABASE_STORAGE_KEY);

  await page.goto('/');
  await page.waitForTimeout(1200);

  const unhandledRejections = await page.evaluate(() => (
    (window as unknown as { __unhandledRejections: string[] }).__unhandledRejections
  ));

  expect(pageErrors).toEqual([]);
  expect(unhandledRejections).toEqual([]);
  await page.getByRole('button', { name: 'Sign in', exact: true }).first().click();
  await expect(page.getByRole('dialog', { name: 'Log in', exact: true })).toBeVisible();
});

test('MOPIQ-WEB-4/6/7/F: existing signed-in user migrates seamlessly from IndexedDB to localStorage and never polls firebaseLocalStorageDb afterward', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  const firebaseUid = 'synthetic-firebase-uid-123';
  const supabaseUid = '00000000-0000-7000-8000-000000000123';
  const email = 'synthetic-migration@example.com';
  const displayName = 'Synthetic Learner';
  const expiresAtSec = Math.floor(Date.now() / 1000) + 3600;
  const supabaseAccessToken = createSyntheticJwt({
    sub: supabaseUid,
    exp: expiresAtSec,
    role: 'authenticated',
  });

  await mockAuthBackends(page, {
    firebaseUid,
    supabaseUid,
    email,
    displayName,
    supabaseAccessToken,
  });

  // Step 1: Load the origin and seed a legacy IndexedDB Firebase Auth user + Supabase session.
  await page.goto('/');
  await page.evaluate(async ({
    apiKey,
    firebaseLocalKey,
    supabaseKey,
    uid,
    sbUid,
    userEmail,
    userName,
    accessToken,
    expSec,
  }) => {
    localStorage.removeItem(firebaseLocalKey);
    localStorage.setItem(
      supabaseKey,
      JSON.stringify({
        access_token: accessToken,
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: expSec,
        refresh_token: 'synthetic-supabase-refresh-token',
        user: {
          id: sbUid,
          aud: 'authenticated',
          role: 'authenticated',
          email: userEmail,
          app_metadata: { firebase_uid: uid },
          user_metadata: {
            firebase_uid: uid,
            mopiq_onboarding_completed: true,
          },
        },
      }),
    );

    await new Promise<void>((resolve, reject) => {
      const openReq = indexedDB.open('firebaseLocalStorageDb', 1);
      openReq.onupgradeneeded = () => {
        const db = openReq.result;
        if (!db.objectStoreNames.contains('firebaseLocalStorage')) {
          db.createObjectStore('firebaseLocalStorage', { keyPath: 'fbase_key' });
        }
      };
      openReq.onerror = () => reject(openReq.error);
      openReq.onsuccess = () => {
        const db = openReq.result;
        const tx = db.transaction(['firebaseLocalStorage'], 'readwrite');
        const store = tx.objectStore('firebaseLocalStorage');
        store.put({
          fbase_key: firebaseLocalKey,
          value: {
            uid,
            email: userEmail,
            emailVerified: true,
            displayName: userName,
            isAnonymous: false,
            providerData: [
              {
                providerId: 'password',
                uid: userEmail,
                displayName: userName,
                email: userEmail,
                phoneNumber: null,
                photoURL: null,
              },
            ],
            stsTokenManager: {
              refreshToken: 'synthetic-firebase-refresh-token',
              accessToken: 'synthetic-firebase-access-token',
              expirationTime: Date.now() + 3600_000,
            },
            createdAt: String(Date.now() - 86_400_000),
            lastLoginAt: String(Date.now() - 60_000),
            apiKey,
            appName: '[DEFAULT]',
          },
        });
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => reject(tx.error);
      };
    });
  }, {
    apiKey: FIREBASE_API_KEY,
    firebaseLocalKey: FIREBASE_LOCAL_AUTH_KEY,
    supabaseKey: SUPABASE_STORAGE_KEY,
    uid: firebaseUid,
    sbUid: supabaseUid,
    userEmail: email,
    userName: displayName,
    accessToken: supabaseAccessToken,
    expSec: expiresAtSec,
  });

  // Step 2: Reload — Firebase Auth should seamlessly migrate the user from IDB to localStorage
  // and keep the user signed in (redirecting / -> /decks).
  await page.goto('/');
  await expect(page).toHaveURL(/\/decks/, { timeout: 15_000 });

  const migrationState = await page.evaluate(async (firebaseLocalKey) => {
    const localRaw = localStorage.getItem(firebaseLocalKey);
    const localUser = localRaw ? JSON.parse(localRaw) : null;
    const idbRecord = await new Promise<unknown>((resolve, reject) => {
      const openReq = indexedDB.open('firebaseLocalStorageDb', 1);
      openReq.onerror = () => reject(openReq.error);
      openReq.onsuccess = () => {
        const db = openReq.result;
        if (!db.objectStoreNames.contains('firebaseLocalStorage')) {
          db.close();
          resolve(null);
          return;
        }
        const tx = db.transaction(['firebaseLocalStorage'], 'readonly');
        const getReq = tx.objectStore('firebaseLocalStorage').get(firebaseLocalKey);
        getReq.onerror = () => reject(getReq.error);
        getReq.onsuccess = () => {
          db.close();
          resolve(getReq.result ?? null);
        };
      };
    });
    return { localUid: localUser?.uid ?? null, idbRecord };
  }, FIREBASE_LOCAL_AUTH_KEY);

  expect(migrationState.localUid).toBe(firebaseUid);
  expect(migrationState.idbRecord).toBeNull();

  // Step 3: Reload again with an indexedDB.open spy — now that migration completed,
  // firebaseLocalStorageDb must never be opened again and the user must stay signed in.
  await page.addInitScript(() => {
    const win = window as unknown as {
      __idbOpenNamesAfterMigration: string[];
      __unhandledRejectionsAfterMigration: string[];
    };
    win.__idbOpenNamesAfterMigration = [];
    win.__unhandledRejectionsAfterMigration = [];
    window.addEventListener('unhandledrejection', (event) => {
      win.__unhandledRejectionsAfterMigration.push(String(event.reason));
    });
    if (window.indexedDB) {
      const originalOpen = window.indexedDB.open.bind(window.indexedDB);
      window.indexedDB.open = ((name: string, version?: number) => {
        win.__idbOpenNamesAfterMigration.push(String(name));
        return originalOpen(name, version);
      }) as IDBFactory['open'];
    }
  });

  await page.goto('/decks');
  await expect(page).toHaveURL(/\/decks/, { timeout: 15_000 });
  await page.waitForTimeout(1300); // > Firebase's 800ms IndexedDB polling interval

  const postMigration = await page.evaluate((firebaseLocalKey) => {
    const win = window as unknown as {
      __idbOpenNamesAfterMigration: string[];
      __unhandledRejectionsAfterMigration: string[];
    };
    const localRaw = localStorage.getItem(firebaseLocalKey);
    return {
      idbOpenNames: win.__idbOpenNamesAfterMigration,
      unhandledRejections: win.__unhandledRejectionsAfterMigration,
      localUid: localRaw ? JSON.parse(localRaw).uid : null,
    };
  }, FIREBASE_LOCAL_AUTH_KEY);

  expect(postMigration.idbOpenNames.filter((n) => n === 'firebaseLocalStorageDb')).toEqual([]);
  expect(postMigration.unhandledRejections).toEqual([]);
  expect(postMigration.localUid).toBe(firebaseUid);
  expect(pageErrors).toEqual([]);
});

test('new email sign-in persists in localStorage across reload without touching firebaseLocalStorageDb', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  const firebaseUid = 'synthetic-new-signin-uid-456';
  const supabaseUid = '00000000-0000-7000-8000-000000000456';
  const email = 'synthetic-signin@example.com';
  const displayName = 'Synthetic Signin';
  const expiresAtSec = Math.floor(Date.now() / 1000) + 3600;
  const supabaseAccessToken = createSyntheticJwt({
    sub: supabaseUid,
    exp: expiresAtSec,
    role: 'authenticated',
  });

  await mockAuthBackends(page, {
    firebaseUid,
    supabaseUid,
    email,
    displayName,
    supabaseAccessToken,
  });

  await page.addInitScript(() => {
    const win = window as unknown as { __idbOpenNames: string[] };
    win.__idbOpenNames = [];
    if (window.indexedDB) {
      const originalOpen = window.indexedDB.open.bind(window.indexedDB);
      window.indexedDB.open = ((name: string, version?: number) => {
        win.__idbOpenNames.push(String(name));
        return originalOpen(name, version);
      }) as IDBFactory['open'];
    }
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Sign in', exact: true }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Log in', exact: true });
  await dialog.getByLabel('Email', { exact: true }).fill(email);
  await dialog.getByLabel('Password', { exact: true }).fill('synthetic-pass-123');
  await dialog.getByRole('button', { name: 'Log in', exact: true }).click();

  await expect(page).toHaveURL(/\/decks/, { timeout: 15_000 });

  // Full page reload must keep the user logged in via browserLocalPersistence with zero auth IDB opens.
  await page.reload();
  await expect(page).toHaveURL(/\/decks/, { timeout: 15_000 });
  await page.waitForTimeout(1200);

  const state = await page.evaluate((firebaseLocalKey) => {
    const win = window as unknown as { __idbOpenNames: string[] };
    const localRaw = localStorage.getItem(firebaseLocalKey);
    return {
      authIdbOpens: win.__idbOpenNames.filter((n) => n === 'firebaseLocalStorageDb'),
      localUid: localRaw ? JSON.parse(localRaw).uid : null,
    };
  }, FIREBASE_LOCAL_AUTH_KEY);

  expect(state.authIdbOpens).toEqual([]);
  expect(state.localUid).toBe(firebaseUid);
  expect(pageErrors).toEqual([]);
});
