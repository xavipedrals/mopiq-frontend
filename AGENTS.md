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
| Onboarding & Auth Routing | `docs/critical-systems/onboarding.md` | `src/router.ts`, `src/components/Welcome.vue`, `src/components/Login.vue` |
| Backend Supabase Migrations | `docs/critical-systems/backend-migrations.md` | `anki-supabase-local` + `database-guardian` |

Never import `firebase/auth`, call `supabase.auth.*`, read `auth.currentUser`, or
invoke `getSupabaseTokensV1` outside `src/auth/`. Never import `@paddle/paddle-js`
outside `src/pricing/` or read raw `.is_premium` outside `src/pricing/entitlements.js`.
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
