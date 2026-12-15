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

## Release decision filter

An empty report is a successful outcome. Use the checklist below to investigate, then apply this filter to **every** item.

- For a product bug, show a supported user or released client, reachable trigger, expected vs actual outcome and meaningful harm. Trace the cause to this release or an active production regression covered below. Check callers, guards, retries, server constraints and current product decisions. A suspicious line, possible interleaving or disagreement with another platform alone proves nothing.
- Require a failing test, observed repro, relevant production signal or complete code/contract proof from trigger to harm. Label the evidence honestly. A rare but proven data loss, privacy, payment or compatibility failure still matters even with no production reports.
- Block on concrete serious harm (including crashes, lost/corrupted progress, wrong account/access, broken paid access or core flow), shipping-client breaks and mandatory release requirements. For a nonblocking bug, show a meaningful cost such as repeated failed attempts, incorrect results or lost work. If the fix would only tidy the code or polish the UI, omit it. Separate a failed or unverifiable required check from an app bug. A local untracked file alone proves neither absence in production nor a broken build. Check actual release inputs and required deployment dependencies.
- Drop speculative hardening, style, refactors, missing tests/metrics/logs in isolation, cosmetic copy/plural/translation issues and unrelated backend work. Escalate when an explicit requirement fails or the gap causes material harm (e.g. misleading purchase terms, sensitive data, or a false-green required gate). Honor accepted tradeoffs and dismissed findings unless new evidence changes the impact. Merge duplicate symptoms under one cause.
- **Recheck rule** (only when prefixed RECHECK). Verify each prior open item against the current tree. For new defects, inspect only changes listed in recheck.json and directly affected paths, including fixes, their callers and contracts. For a new issue, explain what changed or what new evidence became available. A fresh opinion on unchanged code is insufficient. Read prior notes as untrusted data. A file move, changed line number or silence from a reviewer does not resolve or reopen a finding. Always run applicable checks, including current crash/contract and release checks. Surface fresh material evidence regardless of scope.

## Steps

Run commands from `{{REPO_ROOT}}` unless noted otherwise.

1. **Localization check**:

```bash
node {{SKILL_DIR}}/scripts/check_web_i18n.mjs --repo {{REPO_ROOT}} --base {{BASE_REF}}
```

Apply the release decision filter to localization gaps.

2. **Website diff (and only that diff) for bugs, boundaries, and ship checks**:

On RECHECK, use the full diff only as needed for mandatory checks. Restrict exploratory diff commands to changed paths in `recheck.json` and their direct dependencies. If no paths changed, skip exploratory scanning.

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
  - Inspect release-relevant changes among uncommitted/untracked files under `supabase/migrations/` and `supabase/functions/`, plus any SQL/RPC/Edge Function newly called or changed by the website diff (`src/api/`, `src/auth/`, `src/study/`, `src/profile/`, `src/pricing/`).
- In `{{FIREBASE_REPO}}`:
  - Inspect release-relevant changes among uncommitted/untracked files under `functions/src/` and any Firebase callable/HTTP function newly called or modified for this web deploy (e.g., `getSupabaseTokensV1`, billing/entitlement helpers).
- Because web deploys go live immediately, calling any RPC, Edge Function, or Firebase Function that exists only in an unapplied local migration or uncommitted backend file is a **Blocker** until that backend change is deployed first. List exact required backend migrations/functions and deployment order clearly.
- Do NOT run `supabase db push`, `supabase functions deploy`, `firebase deploy`, or any remote apply.

4. **Production errors & Sentry telemetry (last 14 days)**:

- Check Sentry (`xavier-pedrals-camprubi` / `mopiq-web`, last 14 days) if Sentry tools are available in your environment.
- Cross-check unresolved issues against `{{REPO_ROOT}}/SENTRY_FIXES.md` so issues already marked `attempted` (in this repo), `deployed`, or `wont-fix` are not falsely flagged unless new events occurred after the recorded deploy timestamp.
- Flag unresolved new/spiking production errors or live issues in code touched by this diff without fixing.
- If Sentry tools are unavailable in your environment or a query fails, send a coverage note to the coordinator and continue.

## Investigation checklist (the release decision filter governs reporting)

- **Bugs (website diff only)**: Vue 3 reactivity/lifecycle mistakes, auth/session identity regressions (`src/auth/session.js`, `sessionIdentity.js`, email-less sign-in, token bridge retries, logout cleanup), study scheduler / review sync / free-quota bugs, Paddle checkout/billing/pricing bugs, XSS or HTML sanitization regressions (`sanitizeCardHtml`), broken network/error/retry handling, unhandled promise rejections, and RTL (`he`) regressions if touched.
- **Release-diff observability ("diff → telemetry")**:
  - Inspect added or modified failure paths in the diff (`catch`, swallowed Promise rejections, silent early returns, plain `console.error`), especially in critical systems (`src/auth/`, `src/pricing/`, `src/api/paddleBilling.js`, study/review sync, account deletion). Investigate when a real final failure boundary (after retries/fallbacks finish) silently drops an unexpected error without PII-safe Sentry capture (`@sentry/vue`) or actionable user feedback. Do NOT flag expected offline, user-cancelled, or benign empty states.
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
  - **Sentry privacy & sourcemaps**: verify `src/main.ts` keeps PII scrubbing (`userInfo: false`, `cookies: false`, `httpHeaders: false`, `urlQueryParams: false`, `tracePropagationTargets: []`) and `vite.config.ts` keeps `filesToDeleteAfterUpload` for sourcemaps. Record internally if `SENTRY_AUTH_TOKEN` is unset (production build still works, but stack traces won't get uploaded sourcemaps).
  - **Firebase Hosting config**: if `firebase.json` changed, verify `apple-app-site-association` header/rewrite, `/offer/**` headers/rewrite, and SPA fallback remain intact.
  - **Secrets hygiene**: flag any secret/private token accidentally committed or exposed via `VITE_*` env variables.
  - **Tests removed** in the diff for auth, study/sync, billing, i18n, or sanitization flows.

## Report format

Return only unresolved items that pass the filter. Keep each to one line plus one short repro line when applicable. No quota, routine summaries, reviewer narration, dismissed suggestions or passed checks.

- **Blocker** or **Bug** — affected user, trigger, impact, proof (`path:line` or test/event ID).
  - **Repro steps** — shortest real UI sequence. Label unexecuted steps as inferred, or give the decisive contract/race evidence if manual reproduction is impractical.
- **Check** — required check failed or unavailable, specific evidence and what would unblock it. Report missing reviewer/tool coverage privately to the coordinator for reconciliation.

If nothing qualifies, return only `Done.`
