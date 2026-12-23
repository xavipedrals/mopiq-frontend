# Agent instructions

Never stage changes; the user handles staging. Preserve existing staged content.
Do not commit or push without explicit user authorization. Never apply remote
database migrations or deploy functions without the user's explicit request in
the conversation. Preserve contracts used by released iOS, Android and web clients.

## Database guardian handoff

For schema, migration, RPC, RLS, grant, trigger, Edge Function contract, or
client request/response/storage contract changes, read the implementer skill
before editing. UI, presentation, and job orchestration changes that preserve
those contracts do not require a guardian review:

`/Users/xavierpedralscamprubi/iosProjects/anki-server/anki-supabase-local/tools/database-guardian/implementer/SKILL.md`

When the user asks about "production contracts" or "database guardian", follow
the requested operation without reviewing unrelated pending work.

Before reporting that change as ready, queue an independent review:

```bash
python3 /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-supabase-local/scripts/database_guardian.py request --file backend/supabase/migrations/CHANGED_FILE.sql --reason "Change summary; affected clients; validation performed"
```

Name the actual changed contract files with repeated `--file repository/path`
arguments and add relevant caller/context files when needed. The watcher
reviews new SQL/schema edits after its initial baseline. It does not review
old pending work or launch reviews for ordinary UI/service-file edits.
Read the report with `status`. Findings are advisory. Surface `FINDINGS`,
`PARTIAL`, `ERROR`, and `STALE` with their actual meaning. `PASS` means no issues
were found in the supplied scope. It never proves production compatibility or
authorizes deployment. The restricted reviewer must never execute SQL or deploy.

Preserve the existing user approval requirement for every remote migration or
function deployment. A guardian report never grants deployment permission.

## Critical systems guardrails

Before modifying any critical domain—or introducing auth/token, payment/Paddle/premium,
or onboarding/auth-routing logic anywhere in `src/`—read its contract under
`docs/critical-systems/` first and route all changes through its single owner
(enforced by `.agents/hooks.json` and ESLint boundary rules in `eslint.config.js`):

| Critical Domain | Contract | Single Owner |
| :--- | :--- | :--- |
| Auth & Tokens | `docs/critical-systems/auth-tokens.md` | `src/auth/` (`session.js`, `sessionIdentity.js`) |
| Payments, Paywall & Premium | `docs/critical-systems/payments-entitlements.md` | `src/pricing/` (`paddleClient.js`, `entitlements.js`) + `src/api/paddleBilling.js` |
| Onboarding & Auth Routing | `docs/critical-systems/onboarding.md` | `src/onboarding/` (`onboardingState.js`, `onboardingPolicy.js`, `onboardingDraft.js`, `onboardingApi.js`) + `src/router.ts`, `src/components/Onboarding.vue`, `src/components/Welcome.vue`, `src/components/Login.vue` |
| Backend Supabase Migrations | `docs/critical-systems/backend-migrations.md` | `anki-supabase-local` + `database-guardian` |

Never import `firebase/auth`, call `supabase.auth.*`, read `auth.currentUser`, or
invoke `getSupabaseTokensV1` outside `src/auth/`. Never import `@paddle/paddle-js`
outside `src/pricing/` or read raw `.is_premium` outside `src/pricing/entitlements.js`.
Never reference `mopiq_onboarding_completed`, `mopiq_onboarding_stats_id`, or
`upsert_onboarding_stats` outside `src/onboarding/`.
Run `npm run lint:check && npm test && npm run type-check` before handing off.

## Sentry fix log

Always check `SENTRY_FIXES.md` at the repository root **before** investigating or
fixing any Sentry issue:

- If an issue is already `attempted`, `deployed`, or `confirmed`, tell the user
  instead of re-solving it, unless new Sentry events occurred **after** the
  recorded deploy timestamp (in which case mark it `regressed` and rethink the
  fix).
- Whenever you fix, deploy, or verify a Sentry issue in this repository, add or
  update its row in `SENTRY_FIXES.md` with the Sentry ID, status, commit,
  deployed UTC timestamp, and summary.

## Granting Premium to disposable E2E test users

To make a disposable E2E test account Premium in production, use the Supabase
Edge Function `POST /functions/v1/e2e_grant_test_premium_v1` (do **not** rely on
the local `REVENUECAT_SECRET_API_KEY` in `mopiq/customScripts/mopiq_support_tools/.env`,
which is read-only):

- **Preconditions:** Fresh account (< 10 min old) with a synthetic email matching
  `/^mopiq-(?:quota|e2e)-[a-z0-9-]+@example\.com$/`, authenticated via its own
  Supabase JWT (`Authorization: Bearer <token>` + `apikey: <anon_key>`).
- **Required header:** `x-e2e-grant-secret: <E2E_GRANT_TEST_PREMIUM_SECRET>`.
  Grants a 1-hour `anki_premium` entitlement via RevenueCat and triggers the real
  prod `revenuecat_webhook` (poll `get_user_profile` until `has_paid_access === true`).
- **Getting the secret:** Check `E2E_GRANT_TEST_PREMIUM_SECRET` /
  `E2E_GRANT_TEST_PREMIUM_SECRET_FILE` in the environment first. If not set, ask
  the user for it via `request_secret` (`delivery: "file"`) and pass
  `E2E_GRANT_TEST_PREMIUM_SECRET_FILE=<path>` to the E2E runner. Never print or
  commit the secret.
- **Release gate first step (all platforms):** Whenever the user asks to run any
  release gate (`ios-release-review`, `android-release-review`,
  `web-release-review`) or multiple release gates, **first and foremost** —
  before running `prepare_review.py`, launching reviewers/subagents, building,
  linting, or running any other gate step — check whether you already have
  `E2E_GRANT_TEST_PREMIUM_SECRET` (or a live `E2E_GRANT_TEST_PREMIUM_SECRET_FILE`
  path) **from this conversation** (or already set in the current environment).
  If not, immediately call `request_secret` (`delivery: "file"`) before doing
  anything else. Ask **once** per conversation and reuse that same
  `E2E_GRANT_TEST_PREMIUM_SECRET_FILE=<path>` across every release gate run in
  that conversation (never reuse a secret from a previous conversation, and
  never pass it to read-only code reviewers).

## Trimming E2E video recordings

Whenever you generate or share any E2E video recording (Web Playwright `.webm` /
`.mp4`, Android, or iOS), always run
`python3 /Users/xavierpedralscamprubi/iosProjects/mopiq/customScripts/trim_simulator_video.py <video.webm> -o <out.mp4>`
(or `--in-place <file.mp4>`) before sharing/embedding it so dead blank-page
(`about:blank`) or Home Screen lead-ins are removed automatically.
