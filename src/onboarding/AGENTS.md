# Onboarding, Welcome & Auth Routing (Critical System)

This directory is the **single owner** for Web onboarding state (`onboardingState.js`), policy & route-handoff decisions (`onboardingPolicy.js`), questionnaire draft & step machine (`onboardingDraft.js`), and backend completion (`onboardingApi.js`).

Before editing any file here, read [`docs/critical-systems/onboarding.md`](../../docs/critical-systems/onboarding.md).

- Keep all `mopiq_onboarding_completed`, `mopiq_onboarding_stats_id`, and `upsert_onboarding_stats` references inside `src/onboarding/`.
- Route Supabase `user_metadata` transport through `src/auth/session.js` (`readAuthenticatedUserMetadata`, `updateAuthenticatedUserMetadata`); never call `supabase.auth.*` directly here.
- Run `npm run lint:check && npm test && npm run type-check` before handing off.
