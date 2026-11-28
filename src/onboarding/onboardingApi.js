import { supabaseAnonKey } from '../supabaseInit';
import { getAccessToken, getCurrentUser, markOnboardingCompleted } from '../auth/session';
import { edgeFunctionUrl } from '../api/functionsUrl';
import { localeForProfileSync } from '../i18n';
import {
  buildInitialDisplayProfilePayload,
  buildOnboardingStatsPayload,
} from './onboardingDraft';

async function postEdgeJson(name, payload, token) {
  const response = await fetch(edgeFunctionUrl(name), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: supabaseAnonKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }
  return { response, body, text };
}

/**
 * Completes web onboarding using the exact same backend contracts as iOS and Android:
 * 1) POST /functions/v1/upsert_onboarding_stats
 * 2) Mark user_metadata.mopiq_onboarding_completed = true (+ mopiq_onboarding_stats_id)
 * 3) POST /functions/v1/profile-sync to seed public.display_profiles (409 monotonic conflict is safe)
 */
export async function completeWebOnboarding(draft, { isPremium = false } = {}) {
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
    console.warn('Initial profile-sync during onboarding returned', profileResult.response.status);
  }

  return {
    statsId: draft.id,
    profileSynced: profileResult.response.ok || profileResult.response.status === 409,
  };
}
