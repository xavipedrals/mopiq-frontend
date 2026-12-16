import test from 'node:test';
import assert from 'node:assert/strict';

import { createOnboardingDraft } from './onboardingDraft.js';
import {
  ONBOARDING_COMPLETED_METADATA_KEY,
  ONBOARDING_STATS_ID_METADATA_KEY,
  createOnboardingCompleter,
  createOnboardingStateStore,
  normalizeOnboardingFlag,
  resolveAuthenticatedOnboardingRedirect,
  resolveOnboardingPageEntryRedirect,
  resolvePostLoginDestination,
  resolveUnauthenticatedRedirect,
  resolveWelcomePrimaryDestination,
  shouldCheckOnboardingForRoute,
} from './onboardingPolicy.js';

test('normalizeOnboardingFlag preserves strict boolean semantics and nulls everything else', () => {
  assert.equal(normalizeOnboardingFlag(true), true);
  assert.equal(normalizeOnboardingFlag(false), false);
  assert.equal(normalizeOnboardingFlag(null), null);
  assert.equal(normalizeOnboardingFlag(undefined), null);
  assert.equal(normalizeOnboardingFlag('true'), null);
  assert.equal(normalizeOnboardingFlag('false'), null);
  assert.equal(normalizeOnboardingFlag(1), null);
});

test('createOnboardingStateStore caches per UID, supports force refresh, and isolates account switches', async () => {
  let activeUser = { supabaseUid: 'uid-a' };
  const metadataByUid = {
    'uid-a': { [ONBOARDING_COMPLETED_METADATA_KEY]: true },
    'uid-b': { [ONBOARDING_COMPLETED_METADATA_KEY]: false },
  };
  let readCalls = 0;

  const store = createOnboardingStateStore({
    authReady: Promise.resolve(),
    getCurrentUser: () => activeUser,
    readUserMetadata: async (uid) => {
      readCalls += 1;
      return { metadata: metadataByUid[uid] || {}, error: null };
    },
    updateUserMetadata: async () => ({ metadata: null, error: null }),
  });

  // First read fetches and caches true for uid-a.
  assert.equal(await store.getCompletion(), true);
  assert.equal(await store.requiresOnboarding(), false);
  assert.equal(readCalls, 1);

  // Force bypasses cache.
  assert.equal(await store.getCompletion({ force: true }), true);
  assert.equal(readCalls, 2);

  // Switching to uid-b clears cache and never leaks uid-a's completion.
  activeUser = { supabaseUid: 'uid-b' };
  store.syncSessionUser(activeUser);
  assert.equal(await store.getCompletion(), false);
  assert.equal(await store.requiresOnboarding(), true);
  assert.equal(readCalls, 3);

  // Sign-out returns null and clears cache so subsequent re-login re-fetches.
  activeUser = null;
  store.syncSessionUser(null);
  assert.equal(await store.getCompletion(), null);
  assert.equal(await store.requiresOnboarding(), false);

  activeUser = { supabaseUid: 'uid-a' };
  store.syncSessionUser(activeUser);
  assert.equal(await store.getCompletion(), true);
  assert.equal(readCalls, 4);
});

test('createOnboardingStateStore markPending and markCompleted enforce server confirmation', async () => {
  let activeUser = { supabaseUid: 'uid-new' };
  const patches = [];
  let nextUpdateResponse = {
    metadata: { [ONBOARDING_COMPLETED_METADATA_KEY]: false },
    error: null,
  };
  const warnings = [];

  const store = createOnboardingStateStore({
    authReady: Promise.resolve(),
    getCurrentUser: () => activeUser,
    readUserMetadata: async () => {
      throw new Error('should not read when cache is populated by write');
    },
    updateUserMetadata: async (uid, patch) => {
      patches.push({ uid, patch });
      return nextUpdateResponse;
    },
    onWarn: (msg) => warnings.push(msg),
  });

  // markPending writes false and caches it.
  assert.equal(await store.markPending(), true);
  assert.deepEqual(patches[0], {
    uid: 'uid-new',
    patch: { [ONBOARDING_COMPLETED_METADATA_KEY]: false },
  });
  assert.equal(await store.getCompletion(), false);
  assert.equal(await store.requiresOnboarding(), true);

  // markPending failure warns and returns false without throwing.
  nextUpdateResponse = { metadata: null, error: new Error('network') };
  assert.equal(await store.markPending(), false);
  assert.equal(warnings.length, 1);

  // markCompleted rejects if server does not confirm true.
  nextUpdateResponse = { metadata: { [ONBOARDING_COMPLETED_METADATA_KEY]: false }, error: null };
  await assert.rejects(() => store.markCompleted('stats-123'), /not confirmed/i);

  // markCompleted succeeds once server confirms true and updates cache.
  nextUpdateResponse = {
    metadata: {
      [ONBOARDING_COMPLETED_METADATA_KEY]: true,
      [ONBOARDING_STATS_ID_METADATA_KEY]: 'stats-123',
    },
    error: null,
  };
  assert.equal(await store.markCompleted('stats-123'), true);
  assert.deepEqual(patches[patches.length - 1], {
    uid: 'uid-new',
    patch: {
      [ONBOARDING_COMPLETED_METADATA_KEY]: true,
      [ONBOARDING_STATS_ID_METADATA_KEY]: 'stats-123',
    },
  });
  assert.equal(await store.getCompletion(), true);
  assert.equal(await store.requiresOnboarding(), false);

  // Unauthenticated markCompleted throws.
  activeUser = null;
  await assert.rejects(() => store.markCompleted('stats-123'), /sign in/i);
});

test('createOnboardingCompleter executes 3-step contract and never marks completed if stats fail', async () => {
  const draft = {
    ...createOnboardingDraft('11111111-1111-4111-8111-111111111111'),
    whatsYourGoal: 'goalLearnLanguages',
    nativeLanguage: 'languageEnglish',
    whatLanguage: 'languageJapanese',
    howGoodIsYourLanguage: 'upperIntermediate',
    whyLearnLanguage: ['travel', 'culture'],
    howMuchTimePerDay: 'study20minutesPerDay',
  };

  // 1) Happy path with 200 profile-sync
  const calls = [];
  const completeOk = createOnboardingCompleter({
    getAccessToken: async () => 'jwt-token',
    getCurrentUser: () => ({ supabaseUid: 'uid-1', email: 'a@example.com', name: 'Alex' }),
    markOnboardingCompleted: async (id) => {
      calls.push(['markCompleted', id]);
      return true;
    },
    postEdgeJson: async (name, payload) => {
      calls.push([name, payload]);
      if (name === 'upsert_onboarding_stats') {
        return { response: { ok: true, status: 200 }, body: { data: { id: draft.id } } };
      }
      return { response: { ok: true, status: 200 }, body: { ok: true } };
    },
    localeForProfileSync: () => 'en',
  });

  const okRes = await completeOk(draft, { isPremium: true });
  assert.deepEqual(okRes, { statsId: draft.id, profileSynced: true });
  assert.deepEqual(calls.map((c) => c[0]), ['upsert_onboarding_stats', 'markCompleted', 'profile-sync']);

  // 2) Stats error aborts BEFORE markOnboardingCompleted
  let markedOnFailure = false;
  const completeStatsFail = createOnboardingCompleter({
    getAccessToken: async () => 'jwt-token',
    getCurrentUser: () => ({ supabaseUid: 'uid-1', email: 'a@example.com', name: 'Alex' }),
    markOnboardingCompleted: async () => {
      markedOnFailure = true;
    },
    postEdgeJson: async () => ({ response: { ok: false, status: 500 }, body: { error: 'boom' } }),
    localeForProfileSync: () => 'en',
  });
  await assert.rejects(() => completeStatsFail(draft), /boom/);
  assert.equal(markedOnFailure, false);

  // 3) 409 monotonic conflict on profile-sync counts as profileSynced: true
  const complete409 = createOnboardingCompleter({
    getAccessToken: async () => 'jwt-token',
    getCurrentUser: () => ({ supabaseUid: 'uid-1', email: 'a@example.com', name: 'Alex' }),
    markOnboardingCompleted: async () => true,
    postEdgeJson: async (name) => (name === 'upsert_onboarding_stats'
      ? { response: { ok: true, status: 200 }, body: { data: { id: draft.id } } }
      : { response: { ok: false, status: 409 }, body: {} }),
    localeForProfileSync: () => 'en',
  });
  assert.deepEqual(await complete409(draft), { statsId: draft.id, profileSynced: true });

  // 4) Transient 503 on profile-sync warns but does not block completion
  const warnings = [];
  const complete503 = createOnboardingCompleter({
    getAccessToken: async () => 'jwt-token',
    getCurrentUser: () => ({ supabaseUid: 'uid-1', email: 'a@example.com', name: 'Alex' }),
    markOnboardingCompleted: async () => true,
    postEdgeJson: async (name) => (name === 'upsert_onboarding_stats'
      ? { response: { ok: true, status: 200 }, body: { data: { id: draft.id } } }
      : { response: { ok: false, status: 503 }, body: {} }),
    localeForProfileSync: () => 'en',
    onWarn: (msg, status) => warnings.push([msg, status]),
  });
  assert.deepEqual(await complete503(draft), { statsId: draft.id, profileSynced: false });
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0][1], 503);

  // 5) Unauthenticated rejects
  const completeUnauth = createOnboardingCompleter({
    getAccessToken: async () => null,
    getCurrentUser: () => null,
    markOnboardingCompleted: async () => true,
    postEdgeJson: async () => {
      throw new Error('should not post when unauthenticated');
    },
    localeForProfileSync: () => 'en',
  });
  await assert.rejects(() => completeUnauth(draft), /sign in/i);
});

test('routing & handoff helpers enforce safe redirects and /welcome + /onboarding invariants', () => {
  // Post-login destination allowlist
  assert.equal(resolvePostLoginDestination('/decks'), '/decks');
  assert.equal(resolvePostLoginDestination('/decks/abc-123/study'), '/decks/abc-123/study');
  assert.equal(resolvePostLoginDestination('/profile'), '/profile');
  assert.equal(resolvePostLoginDestination('/library'), '/library');
  assert.equal(resolvePostLoginDestination('https://evil.example/decks'), '/decks');
  assert.equal(resolvePostLoginDestination('//evil.example/decks'), '/decks');
  assert.equal(resolvePostLoginDestination('/onboarding'), '/decks');
  assert.equal(resolvePostLoginDestination(''), '/decks');
  assert.equal(resolvePostLoginDestination(undefined), '/decks');

  // Post-checkout /welcome primary CTA destination
  assert.deepEqual(resolveWelcomePrimaryDestination(true), { path: '/onboarding', query: { from: 'checkout' } });
  assert.equal(resolveWelcomePrimaryDestination(false), '/decks');

  // Unauthenticated protected route redirect
  assert.deepEqual(resolveUnauthenticatedRedirect({ path: '/welcome', fullPath: '/welcome?checkout=1' }), {
    path: '/',
  });
  assert.deepEqual(resolveUnauthenticatedRedirect({ path: '/decks/1', fullPath: '/decks/1?tab=cards' }), {
    path: '/',
    query: { login: '1', next: '/decks/1?tab=cards' },
  });

  // Authenticated onboarding gate
  assert.equal(shouldCheckOnboardingForRoute({ path: '/decks', meta: { requiresAuth: true } }), true);
  assert.equal(shouldCheckOnboardingForRoute({ path: '/onboarding', meta: { requiresAuth: true } }), false);
  assert.equal(shouldCheckOnboardingForRoute({ path: '/welcome', meta: { requiresAuth: true } }), false);
  assert.equal(shouldCheckOnboardingForRoute({ path: '/dev/split', meta: { requiresAuth: true, preview: true } }), false);
  assert.equal(shouldCheckOnboardingForRoute({ path: '/pricing', meta: {} }), false);

  assert.deepEqual(
    resolveAuthenticatedOnboardingRedirect({ path: '/decks', meta: { requiresAuth: true } }, false),
    { path: '/onboarding' },
  );
  assert.equal(
    resolveAuthenticatedOnboardingRedirect({ path: '/decks', meta: { requiresAuth: true } }, true),
    null,
  );
  assert.equal(
    resolveAuthenticatedOnboardingRedirect({ path: '/decks', meta: { requiresAuth: true } }, null),
    null,
  );
  assert.equal(
    resolveAuthenticatedOnboardingRedirect({ path: '/welcome', meta: { requiresAuth: true } }, false),
    null,
  );

  // Direct visit to /onboarding
  assert.equal(resolveOnboardingPageEntryRedirect(true), '/decks');
  assert.equal(resolveOnboardingPageEntryRedirect(false), null);
  assert.equal(resolveOnboardingPageEntryRedirect(null), null);
});
