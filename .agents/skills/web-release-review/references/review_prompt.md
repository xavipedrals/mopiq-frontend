# Website Release Review (Independent Single-Reviewer Pass)

You are performing an independent, read-only Website (`anki-frontend`) release review for Mopiq.

## Hard boundary

- **Read-only only.** Do NOT edit, create, or delete any repository files; do NOT fix bugs; do NOT run `git add`, stage, unstage, commit, push, apply migrations, or deploy (`firebase deploy`, `supabase db push`, `supabase functions deploy`).
- **Do NOT run mutating npm scripts.** NEVER run `npm run lint` (it passes `--fix` and edits files) or `npm run build` (it overwrites `dist/` and may upload Sentry sourcemaps). Only run read-only commands.
- **No orchestration recursion.** Do NOT invoke `codex`, `agy`, or any release-review orchestrator. Perform this review directly yourself.
- **Zero hallucinations.** Every finding MUST cite concrete, directly observed evidence (exact `path:line`, exact SQL/symbol name, exact command output, or exact Sentry ID). Do not invent files, lines, APIs, or hypothetical risks outside the release scope.

## Resolved release context

- **Website repo**: `{{REPO_ROOT}}`
- **Current branch**: `{{CURRENT_BRANCH}}` (`{{HEAD_INFO}}`)
- **Comparison baseline**: `{{BASE_REF}}` (`{{BASE_SHA}}`, mode: `{{BASE_MODE}}`, `{{COMPARE_SUMMARY}}`)
- **Committed delta commits**: `{{COMMITTED_COUNT}}` | **Working tree has local changes**: `{{WORKING_TREE_DIRTY}}`
- **Supabase repo**: `{{SUPABASE_REPO}}`
- **Firebase Functions repo**: `{{FIREBASE_REPO}}`
- Do NOT review unrelated iOS or Android code.

## Steps

Run commands from `{{REPO_ROOT}}` unless noted otherwise.

1. **Localization & fast read-only checks**:

```bash
node {{SKILL_DIR}}/scripts/check_web_i18n.mjs --repo {{REPO_ROOT}} --base {{BASE_REF}}
npm test
npx vue-tsc -p tsconfig.app.json --composite false --incremental false --noEmit
```

Report localization gaps, test failures, or TypeScript errors as findings; omit clean output.

2. **Website diff (and only that diff) for bugs and ship checks**:

```bash
git diff --stat {{BASE_REF}}...HEAD
git diff {{BASE_REF}}...HEAD
git diff --cached
git diff
git status --short
```

If `{{BASE_REF}}` is `HEAD`, the release delta is the staged + unstaged + untracked working tree. Flag untracked source/config files whose omission (or accidental inclusion, such as scratch/local files) would be a release risk. Read full changed files when the patch alone is too large to judge safely. Ignore untouched code.

3. **Backend contracts (Supabase & Firebase Functions)**:

- In `{{SUPABASE_REPO}}`:
  - Review uncommitted/untracked files under `supabase/migrations/` and `supabase/functions/`, plus any SQL/RPC/Edge Function newly called or changed by the website diff (`src/api/`, `src/auth/`, `src/study/`, `src/profile/`, `src/pricing/`).
- In `{{FIREBASE_REPO}}`:
  - Review uncommitted/untracked files under `functions/src/` and any Firebase callable/HTTP function newly called or modified for this web release (e.g., `getSupabaseTokensV1`, billing/entitlement helpers).
- Do NOT run `supabase db push`, `supabase functions deploy`, `firebase deploy`, or any remote apply.

4. **Production errors & Sentry telemetry (last 14 days)**:

- Check Sentry (`xavier-pedrals-camprubi` / `mopiq-web`, last 14 days) if Sentry tools are available in your environment.
- Flag unresolved new/spiking errors or live production issues in code touched by this diff without fixing.
- If Sentry tools are unavailable in your environment or a query fails, report that blocked check concisely as a warning and continue.

## What to look for

- **Bugs (website diff only)**: Vue 3 reactivity/lifecycle mistakes, auth/session identity regressions (`src/auth/session.js`, `sessionIdentity.js`, email-less sign-in, token bridge retries, logout cleanup), study scheduler / review sync / free-quota bugs, Paddle checkout/billing/pricing bugs, XSS or HTML sanitization regressions (`sanitizeCardHtml`), broken network/error/retry handling, unhandled promise rejections, and RTL (`he`) regressions if touched.
- **Database & backend contracts**:
  - In changed SQL/functions, flag `DROP` of tables/columns/functions, removed overloads, `CREATE OR REPLACE` changing argument types/defaults, column type changes, `REVOKE`/RLS regressions, and dropped hot-path indexes. Verify web call sites match backend signatures.
  - **Backward compatibility with shipping iOS & Android**: shipping iOS clients still call ShareDeck v1 (`share_deck_version` with `{ p_deck_version_id, update }` and NO `p_card_count`); new required fields belong on `*_v2`. Any breaking backend contract change is a **Blocker**.
  - Flag website code calling an RPC, Edge Function, or Firebase Function that exists only in an unapplied local migration or uncommitted backend file. List those exact migrations/functions clearly so deployment order is known.
- **Missing texts**: Use `check_web_i18n.mjs` across all 14 `APP_LANGUAGES` catalogs (`en`, `es`, `pt`, `fr`, `it`, `ja`, `de`, `nb`, `nl`, `sv`, `he`, `fi`, `da`, `zh-Hans`).
- **Ship checks**:
  - **Staging/debug leakage**: verify `vite.config.ts` still rejects `VITE_MOPIQ_STAGING` in `build`/`preview` modes; verify `src/debug/flags.js` keeps debug flags gated to loopback hosts; flag any hardcoded `127.0.0.1` / `localhost` / staging URLs or sandbox Paddle tokens in production paths.
  - **Sentry privacy & sourcemaps**: verify `src/main.ts` keeps PII scrubbing (`userInfo: false`, `cookies: false`, `httpHeaders: false`, `urlQueryParams: false`, `tracePropagationTargets: []`) and `vite.config.ts` keeps `filesToDeleteAfterUpload` for sourcemaps.
  - **Firebase Hosting config**: if `firebase.json` changed, verify `apple-app-site-association` header/rewrite, `/offer/**` headers/rewrite, and SPA fallback remain intact.
  - **Secrets hygiene**: flag any secret/private token accidentally committed or exposed via `VITE_*` env variables.
  - **Tests removed** in the diff for auth, study/sync, billing, i18n, or sanitization flows.

## Report format

Cut to the point. Report only unresolved blockers, confirmed bugs, and actionable warnings, ordered by severity. Every bullet MUST include concrete evidence (`path:line`, symbol/SQL/migration name, failing test/type error, or Sentry ID) so an independent verifier can check it quickly. Distinguish confirmed bugs from unverified/blocked risks.

Omit successful checks, passing counts, clean results, completed fixes, reassurance, release summaries, routine progress narration, and benign notes.

Use this exact compact list format (each finding appearing once):

```markdown
- **Blocker — Title** (`path:line`) — what breaks, its impact, and exact evidence.
- **Bug — Title** (`path:line`) — trigger, resulting incorrect behavior, and exact evidence.
- **Warning — Title** (`path` or check) — unresolved risk or blocked verification, and exact evidence.
```

If nothing needs attention, output only `Done.`
