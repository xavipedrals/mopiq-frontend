# Critical System Contract: Onboarding, Welcome & Auth Routing (Web)

## 1. Single Owner & Entry Points

All onboarding state, completion persistence, questionnaire logic, backend submission, and auth-routing/handoff policy live under **`src/onboarding/`**, consumed by the thin UI/router shells:

- **State & Handoff Facade**: `src/onboarding/onboardingState.js`
  - `getOnboardingCompletion({ force })`, `requiresAccountOnboarding({ force })`, `markOnboardingPending()`, `markOnboardingCompleted(statsId)`, `clearOnboardingCompletionCache()`.
  - Subscribes to `onSessionChange` (clearing per-UID cache on sign-out or account switch) and `onNewAccountSignIn` (marking newly registered accounts pending).
  - Re-exports routing/handoff decisions: `resolvePostLoginDestination`, `resolveWelcomePrimaryDestination`, `shouldCheckOnboardingForRoute`, `resolveUnauthenticatedRedirect`, `resolveAuthenticatedOnboardingRedirect`, `resolveOnboardingPageEntryRedirect`.
- **Pure Policy & Store Factory**: `src/onboarding/onboardingPolicy.js`
  - Owns canonical metadata keys (`mopiq_onboarding_completed`, `mopiq_onboarding_stats_id`), `normalizeOnboardingFlag`, `createOnboardingStateStore`, `createOnboardingCompleter`, and all pure route/handoff helpers.
- **Draft & Step Machine**: `src/onboarding/onboardingDraft.js`
  - `createOnboardingDraft`, `nextOnboardingPage`, `progressForOnboardingPage`, `requiresWebOnboarding`, `buildOnboardingStatsPayload`, `buildInitialDisplayProfilePayload`.
- **Backend Completion API**: `src/onboarding/onboardingApi.js`
  - `completeWebOnboarding(draft, { isPremium })` — runs `upsert_onboarding_stats` → `markOnboardingCompleted(draft.id)` → `profile-sync`.
- **Thin UI & Router Shells**:
  - `src/router.ts` — awaits `authReady`, enforces `meta.requiresAuth`, `/pricing` visibility, and onboarding redirect via `src/onboarding/onboardingState.js`.
  - `src/components/Onboarding.vue` + `src/components/onboarding/*` — renders questionnaire steps and calls `completeWebOnboarding`.
  - `src/components/Welcome.vue` — Paddle Checkout `successUrl` (`/welcome`) landing, delegating onboarding check and CTA destination to `src/onboarding/onboardingState.js`.
  - `src/components/Login.vue` — sign-in/registration sheet routing auth through `src/auth/session.js` and post-login redirect validation through `resolvePostLoginDestination`.

## 2. Forbidden Patterns (Enforced by ESLint)

- **NEVER** read, write, or reference `mopiq_onboarding_completed` or `mopiq_onboarding_stats_id` outside `src/onboarding/`.
- **NEVER** call `upsert_onboarding_stats` outside `src/onboarding/`.
- **NEVER** call `supabase.auth.*` directly in `src/onboarding/` — delegate metadata transport to `readAuthenticatedUserMetadata` / `updateAuthenticatedUserMetadata` in `src/auth/session.js`.
- **NEVER** duplicate post-login `next` allowlisting or onboarding redirect checks outside `src/onboarding/onboardingPolicy.js`.
- **NEVER** let one account's cached completion exempt another newly created or switched account in the same browser session.

## 3. Non-Negotiable Invariants

1. **Auth readiness before protected routes**: `router.beforeEach` must await `authReady` before redirecting `meta.requiresAuth` routes (except `meta.skipAuthReady`, e.g. `/delete-account`).
2. **Per-UID cache isolation**: `completionCache` clears automatically on sign-out and on `supabaseUid` change (`syncSessionUser`).
3. **Strict pending check**: `requiresWebOnboarding(completion)` is `true` only when remote `mopiq_onboarding_completed` is strictly `false` (legacy/existing accounts with `null`/`undefined` are never forced into onboarding).
4. **Server-confirmed completion**: `completeWebOnboarding` only marks `mopiq_onboarding_completed = true` after `upsert_onboarding_stats` confirms `data.id === draft.id`, and `markOnboardingCompleted` throws unless Supabase echoes `mopiq_onboarding_completed === true`.
5. **Post-checkout return path**: `/welcome` remains reachable as Paddle's `successUrl` and is exempt from the `/onboarding` redirect until the user clicks through.
6. **Clean session handoff**: `Login.vue` never bypasses `src/auth/session.js` or touches `firebaseInit` directly, and only redirects to allowlisted internal paths via `resolvePostLoginDestination`.

## 4. Required Verification

1. `npm run lint:check`
2. `npm test` (must include `src/onboarding/onboardingDraft.test.js` and `src/onboarding/onboardingPolicy.test.js`)
3. `npm run type-check` and `npm run build`

## 5. Mandatory Handoff Summary

Include a short **Onboarding Audit** confirming single-owner routing through `src/onboarding/`, per-account cache isolation, zero ESLint boundary violations, and passing tests/type-check/build.
