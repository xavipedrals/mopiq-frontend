import { supabaseAnonKey } from '../supabaseInit';
import { getAccessToken, getCurrentUser } from '../auth/session';
import { edgeFunctionUrl } from '../api/functionsUrl';
import { localeForProfileSync } from '../i18n';
import { markOnboardingCompleted } from './onboardingState';
import { createOnboardingCompleter } from './onboardingPolicy.js';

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
export const completeWebOnboarding = createOnboardingCompleter({
  getAccessToken,
  getCurrentUser,
  markOnboardingCompleted,
  postEdgeJson,
  localeForProfileSync,
});
