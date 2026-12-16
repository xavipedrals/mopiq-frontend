# Critical Systems Guardrails (Mopiq Web)

Mopiq Web protects its high-risk client domains with ESLint boundary rules, Antigravity lifecycle hooks, and concise domain contracts. *(Web has no local database; backend Supabase migrations are governed by `database-guardian`.)*

## Protected Domains

| Domain | Contract | Single Owner |
| :--- | :--- | :--- |
| **Auth & Tokens** | [auth-tokens.md](./auth-tokens.md) | `src/auth/` (`session.js`, `sessionIdentity.js`) |
| **Payments, Paywall & Premium** | [payments-entitlements.md](./payments-entitlements.md) | `src/pricing/` (`paddleClient.js`, `entitlements.js`, `paddleConfig.js`, `plan.js`, `visibility.js`) + `src/api/paddleBilling.js` |
| **Onboarding & Routing** | [onboarding.md](./onboarding.md) | `src/onboarding/` (`onboardingState.js`, `onboardingPolicy.js`, `onboardingDraft.js`, `onboardingApi.js`) + `src/router.ts`, `src/components/Onboarding.vue`, `src/components/Welcome.vue`, `src/components/Login.vue` |
| **Backend Migrations** | [backend-migrations.md](./backend-migrations.md) | `anki-supabase-local` + `database-guardian` |

## Mechanical Enforcement

1. **ESLint 9 Boundary Rules (`eslint.config.js` / `npm run lint:check`)**: Rejects `firebase/auth` imports, `supabase.auth.*`, `auth.currentUser`, and `getSupabaseTokensV1` outside `src/auth/`; rejects `@paddle/paddle-js` imports outside `src/pricing/`; rejects raw `.is_premium` reads outside `src/pricing/entitlements.js`; and rejects `mopiq_onboarding_completed`, `mopiq_onboarding_stats_id`, and `upsert_onboarding_stats` outside `src/onboarding/`.
2. **Antigravity Hooks (`.agents/hooks.json` + `.agents/hooks/critical_systems_guard.py`)**:
   - `PreToolUse` denies edits touching critical domains (or introducing sensitive primitives anywhere in `src/`) until the matching contract doc has been read in the current session.
   - `Stop` runs `npm run lint:check` whenever critical `src/` files were modified.
3. **Cross-Agent Rules**: Root `AGENTS.md`, directory `AGENTS.md` files (`src/auth/`, `src/pricing/`, `src/onboarding/`), and `.cursor/rules/10-critical-systems.mdc` point every coding agent to these contracts.
