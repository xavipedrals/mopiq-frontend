# Website Pre-Deploy Review (Independent Single-Reviewer Pass)

You are performing an independent, read-only pre-deploy review for Mopiq web (`anki-frontend`, deployed immediately to `https://mopiq.app` via Firebase Hosting).

Because web deploys go live to 100% of users immediately (no store review or staged rollout), pay extra attention to production regressions, critical-system boundaries, immediate backend-dependency ordering, and live Sentry issues.

## Hard boundary

- **Read-only only.** Do NOT edit, create, or delete any repository files; do NOT fix bugs; do NOT run `git add`, stage, unstage, commit, push, apply migrations, or deploy (`firebase deploy`, `supabase db push`, `supabase functions deploy`).
- **No build/test/lint runs here.** Do NOT run `npm run lint`, `npm run lint:check`, `npm test`, `vue-tsc`, `vite build`, or `playwright` during this parallel reviewer pass (the coordinator runs lint, unit tests, type-check, temp-dir production build, and Playwright smoke tests once centrally). Run only the read-only i18n check script and git/file inspection.
- **No orchestration recursion.** Do NOT invoke `codex`, `agy`, or any release-review orchestrator. Perform this review directly yourself.
- **Zero hallucinations.** Every finding MUST cite concrete, directly observed evidence (exact `path:line`, exact SQL/symbol name, exact command output, or exact Sentry ID). Do not invent files, lines, APIs, or hypothetical risks outside the deploy scope.

## Resolved deploy context

- **Website repo**: `{{REPO_ROOT}}`
- **Current branch**: `{{CURRENT_BRANCH}}` (`{{HEAD_INFO}}`)
- **Comparison baseline**: `{{BASE_REF}}` (`{{BASE_SHA}}`, mode: `{{BASE_MODE}}`, `{{COMPARE_SUMMARY}}`)
- **Committed delta commits**: `{{COMMITTED_COUNT}}` | **Working tree has local changes**: `{{WORKING_TREE_DIRTY}}`
- **Last local Firebase Hosting deploy cache**: `{{LAST_HOSTING_CACHE}}`
- **Production Sentry env**: `{{SENTRY_ENV_STATUS}}`
- **Supabase repo**: `{{SUPABASE_REPO}}`
- **Firebase Functions repo**: `{{FIREBASE_REPO}}`
- Do NOT review unrelated iOS or Android code.

## Steps

Run commands from `{{REPO_ROOT}}` unless noted otherwise.

1. **Localization check**:

```bash
node {{SKILL_DIR}}/scripts/check_web_i18n.mjs --repo {{REPO_ROOT}} --base {{BASE_REF}}
```

Report localization gaps as findings; omit clean output.

2. **Website diff (and only that diff) for bugs, boundaries, and ship checks**:

```bash
git diff --stat {{BASE_REF}}...HEAD
git diff {{BASE_REF}}...HEAD
git diff --cached
git diff
git status --short
```

If `{{BASE_REF}}` is `HEAD`, the deploy delta is the staged + unstaged + untracked working tree. Remember that `npm run build` bundles the current working tree (including unstaged/untracked `src/` and `public/` files), so flag unintended scratch/local files or half-finished edits as a deploy risk. Read full changed files when the patch alone is too large to judge safely. Ignore untouched code.

3. **Backend contracts & deploy-order check (Supabase & Firebase Functions)**:

- In `{{SUPABASE_REPO}}`:
  - Review uncommitted/untracked files under `supabase/migrations/` and `supabase/functions/`, plus any SQL/RPC/Edge Function newly called or changed by the website diff (`src/api/`, `src/auth/`, `src/study/`, `src/profile/`, `src/pricing/`).
- In `{{FIREBASE_REPO}}`:
  - Review uncommitted/untracked files under `functions/src/` and any Firebase callable/HTTP function newly called or modified for this web deploy (e.g., `getSupabaseTokensV1`, billing/entitlement helpers).
- Because web deploys go live immediately, calling any RPC, Edge Function, or Firebase Function that exists only in an unapplied local migration or uncommitted backend file is a **Blocker** until that backend change is deployed first. List exact required backend migrations/functions and deployment order clearly.
- Do NOT run `supabase db push`, `supabase functions deploy`, `firebase deploy`, or any remote apply.

4. **Production errors & Sentry telemetry (last 14 days)**:

- Check Sentry (`xavier-pedrals-camprubi` / `mopiq-web`, last 14 days) if Sentry tools are available in your environment.
- Cross-check unresolved issues against `{{REPO_ROOT}}/SENTRY_FIXES.md` so issues already marked `attempted` (in this repo), `deployed`, or `wont-fix` are not falsely flagged unless new events occurred after the recorded deploy timestamp.
- Flag unresolved new/spiking production errors or live issues in code touched by this diff without fixing.
- If Sentry tools are unavailable in your environment or a query fails, report that blocked check concisely as a warning and continue.

## What to look for

- **Bugs (website diff only)**: Vue 3 reactivity/lifecycle mistakes, auth/session identity regressions (`src/auth/session.js`, `sessionIdentity.js`, email-less sign-in, token bridge retries, logout cleanup), study scheduler / review sync / free-quota bugs, Paddle checkout/billing/pricing bugs, XSS or HTML sanitization regressions (`sanitizeCardHtml`), broken network/error/retry handling, unhandled promise rejections, and RTL (`he`) regressions if touched.
- **Release-diff observability ("diff → telemetry")**:
  - Inspect added or modified failure paths in the diff (`catch`, swallowed Promise rejections, silent early returns, plain `console.error`), especially in critical systems (`src/auth/`, `src/pricing/`, `src/api/paddleBilling.js`, study/review sync, account deletion). Report a **Warning** when a real final failure boundary (after retries/fallbacks finish) silently drops an unexpected error without PII-safe Sentry capture (`@sentry/vue`) or actionable user feedback. Do NOT flag expected offline, user-cancelled, or benign empty states.
  - Confirm modified funnel steps still emit their `src/analytics.js` events (`web_landing_anonymous`, `web_login`) while respecting analytics consent gating, net-new user-facing features have a clear post-deploy signal, and `SENTRY_FIXES.md` `attempted` rows correspond to changes actually present in the diff.
- **Critical-systems single owners** (per `AGENTS.md` and `docs/critical-systems/`):
  - No `firebase/auth`, `supabase.auth.*`, `auth.currentUser`, or `getSupabaseTokensV1` outside `src/auth/`.
  - No `@paddle/paddle-js` outside `src/pricing/` and no raw `.is_premium` outside `src/pricing/entitlements.js`.
  - Auth/onboarding routing stays owned by `src/router.ts`, `src/components/Welcome.vue`, and `src/components/Login.vue`.
- **Database & backend contracts**:
  - In changed SQL/functions, flag `DROP` of tables/columns/functions, removed overloads, `CREATE OR REPLACE` changing argument types/defaults, column type changes, `REVOKE`/RLS regressions, and dropped hot-path indexes. Verify web call sites match backend signatures.
  - **Backward compatibility with shipping iOS & Android**: shipping iOS clients still call ShareDeck v1 (`share_deck_version` with `{ p_deck_version_id, update }` and NO `p_card_count`); new required fields belong on `*_v2`. Any breaking backend contract change is a **Blocker**.
- **Missing texts**: Use `check_web_i18n.mjs` across all 14 `APP_LANGUAGES` catalogs (`en`, `es`, `pt`, `fr`, `it`, `ja`, `de`, `nb`, `nl`, `sv`, `he`, `fi`, `da`, `zh-Hans`).
- **Immediate-deploy ship checks**:
  - **Staging/debug leakage**: verify `vite.config.ts` still rejects `VITE_MOPIQ_STAGING` in `build`/`preview` modes; verify `src/debug/flags.js` keeps debug flags gated to loopback hosts; flag any hardcoded `127.0.0.1` / `localhost` / staging URLs or sandbox Paddle tokens in production paths.
  - **Sentry privacy & sourcemaps**: verify `src/main.ts` keeps PII scrubbing (`userInfo: false`, `cookies: false`, `httpHeaders: false`, `urlQueryParams: false`, `tracePropagationTargets: []`) and `vite.config.ts` keeps `filesToDeleteAfterUpload` for sourcemaps. Note as a warning if `SENTRY_AUTH_TOKEN` is unset (production build still works, but stack traces won't get uploaded sourcemaps).
  - **Firebase Hosting config**: if `firebase.json` changed, verify `apple-app-site-association` header/rewrite, `/offer/**` headers/rewrite, and SPA fallback remain intact.
  - **Secrets hygiene**: flag any secret/private token accidentally committed or exposed via `VITE_*` env variables.
  - **Tests removed** in the diff for auth, study/sync, billing, i18n, or sanitization flows.

## Report format

Cut to the point. Report only unresolved blockers, confirmed bugs, and actionable warnings, ordered by severity. Every bullet MUST include concrete evidence (`path:line`, symbol/SQL/migration name, or Sentry ID) so an independent verifier can check it quickly. Distinguish confirmed bugs from unverified/blocked risks.

Omit successful checks, passing counts, clean results, completed fixes, reassurance, release summaries, routine progress narration, and benign notes.

Use this exact compact list format (each finding appearing once):

```markdown
- **Blocker — Title** (`path:line`) — what breaks, its impact, and exact evidence.
- **Bug — Title** (`path:line`) — trigger, resulting incorrect behavior, and exact evidence.
- **Warning — Title** (`path` or check) — unresolved risk or blocked verification, and exact evidence.
```

If nothing needs attention, output only `Done.`
