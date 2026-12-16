import {
  buildInitialDisplayProfilePayload,
  buildOnboardingStatsPayload,
  requiresWebOnboarding,
} from './onboardingDraft.js';

export const ONBOARDING_COMPLETED_METADATA_KEY = 'mopiq_onboarding_completed';
export const ONBOARDING_STATS_ID_METADATA_KEY = 'mopiq_onboarding_stats_id';

export function normalizeOnboardingFlag(value) {
  if (value === true) return true;
  if (value === false) return false;
  return null;
}

/**
 * Pure, per-account onboarding completion state store.
 * Single owner of `mopiq_onboarding_completed` / `mopiq_onboarding_stats_id`
 * semantics and per-UID cache isolation.
 */
export function createOnboardingStateStore({
  authReady,
  getCurrentUser,
  readUserMetadata,
  updateUserMetadata,
  onWarn = (message, error) => console.warn(message, error),
}) {
  const completionCache = new Map();
  let lastSupabaseUid = null;

  function clear() {
    completionCache.clear();
  }

  function syncSessionUser(user) {
    const nextUid = user?.supabaseUid || null;
    if (!nextUid || (lastSupabaseUid && lastSupabaseUid !== nextUid)) {
      completionCache.clear();
    }
    lastSupabaseUid = nextUid;
  }

  async function getCompletion({ force = false } = {}) {
    await authReady;
    const uid = getCurrentUser()?.supabaseUid;
    if (!uid) return null;
    if (!force && completionCache.has(uid)) {
      return completionCache.get(uid);
    }
    const { metadata, error } = await readUserMetadata(uid);
    if (error || !metadata) return null;
    const flag = normalizeOnboardingFlag(metadata[ONBOARDING_COMPLETED_METADATA_KEY]);
    completionCache.set(uid, flag);
    return flag;
  }

  async function requiresOnboarding({ force = false } = {}) {
    const completion = await getCompletion({ force });
    return requiresWebOnboarding(completion);
  }

  async function markPending() {
    const uid = getCurrentUser()?.supabaseUid;
    if (!uid) return false;
    const { metadata, error } = await updateUserMetadata(uid, {
      [ONBOARDING_COMPLETED_METADATA_KEY]: false,
    });
    if (error || !metadata) {
      onWarn('Could not mark onboarding pending', error);
      return false;
    }
    completionCache.set(uid, false);
    return true;
  }

  async function markCompleted(statsId) {
    const uid = getCurrentUser()?.supabaseUid;
    if (!uid) throw new Error('Sign in to save onboarding.');
    const patch = {
      [ONBOARDING_COMPLETED_METADATA_KEY]: true,
      ...(statsId ? { [ONBOARDING_STATS_ID_METADATA_KEY]: statsId } : {}),
    };
    const { metadata, error } = await updateUserMetadata(uid, patch);
    if (error || !metadata) {
      throw error || new Error('Onboarding completion was not confirmed.');
    }
    if (metadata[ONBOARDING_COMPLETED_METADATA_KEY] !== true) {
      throw new Error('Onboarding completion was not confirmed.');
    }
    completionCache.set(uid, true);
    return true;
  }

  return {
    clear,
    syncSessionUser,
    getCompletion,
    requiresOnboarding,
    markPending,
    markCompleted,
  };
}

/**
 * Pure factory for the 3-step backend onboarding completion contract:
 * 1) POST /functions/v1/upsert_onboarding_stats
 * 2) Mark user_metadata.mopiq_onboarding_completed = true (+ mopiq_onboarding_stats_id)
 * 3) POST /functions/v1/profile-sync (409 monotonic conflict is safe; transient error is non-blocking)
 */
export function createOnboardingCompleter({
  getAccessToken,
  getCurrentUser,
  markOnboardingCompleted,
  postEdgeJson,
  localeForProfileSync,
  onWarn = (message, status) => console.warn(message, status),
}) {
  return async function completeWebOnboarding(draft, { isPremium = false } = {}) {
    const token = await getAccessToken();
    const user = getCurrentUser();
    if (!token || !user) {
      throw new Error('Sign in to finish setting up your account.');
    }

    const statsPayload = buildOnboardingStatsPayload(draft);
    const statsResult = await postEdgeJson('upsert_onboarding_stats', statsPayload, token);
    if (!statsResult.response.ok || statsResult.body?.data?.id !== draft.id) {
      throw new Error(statsResult.body?.error || 'Could not save your study goals. Please try again.');
    }

    await markOnboardingCompleted(draft.id);

    const profilePayload = buildInitialDisplayProfilePayload(draft, {
      user,
      isPremium,
      locale: localeForProfileSync(),
    });
    const profileResult = await postEdgeJson('profile-sync', profilePayload, token);
    if (!profileResult.response.ok && profileResult.response.status !== 409) {
      // Onboarding answers and completion marker are already confirmed; do not block entry if profile-sync transiently fails.
      onWarn('Initial profile-sync during onboarding returned', profileResult.response.status);
    }

    return {
      statsId: draft.id,
      profileSynced: profileResult.response.ok || profileResult.response.status === 409,
    };
  };
}

/**
 * Validates and resolves the post-sign-in route destination from `Login.vue`.
 * Only internal app routes (`/decks...`, `/profile`, `/library`) are accepted;
 * external or unexpected targets fall back to `/decks`.
 */
export function resolvePostLoginDestination(next) {
  if (
    typeof next === 'string'
    && (next.startsWith('/decks') || next === '/profile' || next === '/library')
  ) {
    return next;
  }
  return '/decks';
}

/**
 * Resolves the primary CTA destination from post-checkout `/welcome`.
 */
export function resolveWelcomePrimaryDestination(needsOnboarding) {
  return needsOnboarding
    ? { path: '/onboarding', query: { from: 'checkout' } }
    : '/decks';
}

/**
 * Returns true when an authenticated route navigation must check whether the
 * account still has pending onboarding.
 */
export function shouldCheckOnboardingForRoute(to) {
  return Boolean(
    to?.meta?.requiresAuth
    && to.path !== '/onboarding'
    && to.path !== '/welcome'
    && !to.meta?.preview,
  );
}

/**
 * Resolves the redirect target when an unauthenticated visitor hits a
 * `meta.requiresAuth` route.
 */
export function resolveUnauthenticatedRedirect(to) {
  if (to?.path === '/welcome') {
    return { path: '/' };
  }
  return { path: '/', query: { login: '1', next: to?.fullPath || '/decks' } };
}

/**
 * Resolves whether an authenticated navigation must be redirected to `/onboarding`.
 */
export function resolveAuthenticatedOnboardingRedirect(to, completion) {
  if (!shouldCheckOnboardingForRoute(to)) {
    return null;
  }
  if (requiresWebOnboarding(completion)) {
    return { path: '/onboarding' };
  }
  return null;
}

/**
 * Resolves whether a direct visit to `/onboarding` should immediately leave
 * because the account has already completed onboarding.
 */
export function resolveOnboardingPageEntryRedirect(completion) {
  return completion === true ? '/decks' : null;
}
