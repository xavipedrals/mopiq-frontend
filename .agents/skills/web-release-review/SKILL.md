---
name: web-release-review
description: >-
  Runs Mopiq web's (anki-frontend) immediate-deploy release pipeline: Phase A
  performs a read-only pre-deploy gate (dual Antigravity + Codex inspection for
  diff bugs, critical-system boundaries, diff-to-telemetry observability,
  14-locale i18n, Supabase/Firebase deploy-order compatibility, and Sentry
  errors cross-checked with SENTRY_FIXES.md, plus coordinator-owned lint:check,
  unit tests, read-only type-check, temp-dir production Vite build, and
  Playwright smoke tests) ending in a Deploy / Hold verdict; Phase B, only
  after explicit user approval, builds and deploys to Firebase Hosting
  (https://mopiq.app) and runs immediate live smoke + Sentry verification. Use
  only when the user explicitly asks to run the web/website release review or
  deploy pipeline, or invokes web-release-review.
disable-model-invocation: true
---

# Website Release Gate & Guided Immediate Deploy (Dual Antigravity + Codex)

Web (`anki-frontend`) deploys directly to `https://mopiq.app` (Firebase project `anki-e894e`) with **no store review or staged rollout**. This skill splits into two strictly separated phases:

- **Phase A — Pre-Deploy Gate (strictly read-only):** Dual Antigravity + Codex diff/contract/observability review + coordinator-owned local checks (`lint:check`, unit tests, read-only `vue-tsc`, temp-dir production Vite build, Playwright public smoke) → `Deploy` / `Deploy with warnings` / `Hold` verdict.
- **Phase B — Guided Deploy & Live Smoke (explicit approval required):** Only after the user explicitly replies to deploy, runs `npm run build && firebase deploy --only hosting`, verifies live HTTP headers/rewrites + live Playwright smoke against `https://mopiq.app`, and checks Sentry for immediate regressions.

## Gate & Hard Boundaries

- If the current user message did not explicitly ask to run this review/deploy pipeline, stop and do nothing. Explicit asks are `/web-release-review`, "run the web release review", "prepare a web deploy", or a direct request to use `web-release-review`.
- **First and foremost (before Step 1):** As soon as the user asks to run this gate (or multiple release gates), acquire `E2E_GRANT_TEST_PREMIUM_SECRET` in Step 0 before running `prepare_review.py`, launching reviewers, building, or starting any other check — unless you already have a live secret/file from earlier in this same conversation.
- Do not start because the user asked a general question about the website, bugs, i18n, or deployments.
- **Phase A is strictly read-only.** Neither the coordinator nor either reviewer may edit repository files, fix bugs, run `npm run lint` (`--fix`), overwrite `dist/`, stage (`git add`), commit, push, apply migrations, or deploy anything. Keep temp build outputs and logs under `/tmp`.
- **Never deploy without explicit user approval after Phase A.** Never deploy on a `Hold` verdict. Never run `supabase db push`, `supabase functions deploy`, or `firebase deploy --only functions` here.
- **Never stage (`git add`), commit, or push** unless the user explicitly asks in that conversation.

---

## Phase A — Read-Only Pre-Deploy Gate

Run all steps from the chat the user spawned.

### 0. First and foremost — Acquire `E2E_GRANT_TEST_PREMIUM_SECRET` (before everything else)

The mandatory pre-release production E2E gate needs the Supabase Edge Function key `E2E_GRANT_TEST_PREMIUM_SECRET` (`POST /functions/v1/e2e_grant_test_premium_v1`) to create temporary 1-hour Premium entitlements for disposable test accounts.

**Before running `prepare_review.py`, launching Antigravity/Codex reviewers, linting, building, running unit/Playwright tests, or starting any other gate work:**

1. **Check whether you already have it from this conversation** (or already set in the current shell environment via `E2E_GRANT_TEST_PREMIUM_SECRET` / an existing non-empty `E2E_GRANT_TEST_PREMIUM_SECRET_FILE`):
   - If the user already provided the key earlier in **this same conversation** (via `request_secret` returning a still-existing non-empty file path, or pasted in this conversation and saved via `request_secret` with `delivery: "file"` + `value`), **do NOT ask again** — reuse that same `E2E_GRANT_TEST_PREMIUM_SECRET_FILE=<path>` across this gate and any other release gates requested in this conversation.
   - **Never** reuse a secret or file path from an old/previous conversation.
2. **If you do not already have it from this conversation, ask immediately as your very first action:**
   - Call `request_secret` (`delivery: "file"`) right away (open the private secret card immediately — do not ask in chat whether to open it):
     - `label`: `"Supabase E2E Premium grant key (E2E_GRANT_TEST_PREMIUM_SECRET)"`
     - `reason`: `"Required up front to create disposable Premium test users via e2e_grant_test_premium_v1 for the pre-release production E2E gate(s)."`
   - If `request_secret` is unavailable in your harness, ask the user in chat immediately (before Step 1) for `E2E_GRANT_TEST_PREMIUM_SECRET` or `E2E_GRANT_TEST_PREMIUM_SECRET_FILE`.
   - When the user asks to run **multiple release gates** (e.g., iOS + Android + Web), ask **once** up front and pass the same `E2E_GRANT_TEST_PREMIUM_SECRET_FILE=<path>` to every gate in that conversation.
3. **Security & scoping:**
   - Never print, echo, log, or commit the secret value.
   - Do **not** include the secret value or file path in `<prompt_file>` or pass it to the read-only Antigravity/Codex reviewers. Only the coordinator passes `E2E_GRANT_TEST_PREMIUM_SECRET_FILE=<path>` to `npm run test:e2e:release-prod` in Step 2b.
   - If the user declines or cannot provide the key, do not silently skip the E2E gate — report it as **Unverified / Blocked (`Hold`)** (or confirm whether to proceed with the remaining read-only checks anyway).

### 1. Prepare the identical review prompt

Run the preparation script once (sandboxed) to resolve the deploy baseline (`web-deploy-*` tag > git tag > `origin/main` ahead > dirty working tree > `HEAD~1`, or explicit `--base`) and render one shared prompt file under `/tmp`:

```bash
python3 /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend/.agents/skills/web-release-review/scripts/prepare_review.py --repo /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend
```

If the user specified an explicit comparison ref/commit (for example, the SHA of the last deploy), append `--base <ref>`. If the script fails, stop and report the error.

Read the rendered `<prompt_file>` printed by the script so you have its exact verbatim text. Also record the initial `git status --short` output so you can verify at the end of Phase A that repository files and staging state were not changed.

The shared helper records local file fingerprints under the private run directory. After a completed review for the same checkout, branch and baseline, preparation automatically prefixes RECHECK and supplies changed paths plus prior decisions to both reviewers. Use `--full` for a requested fresh audit, a new release/deploy cycle or an invalid prior scope. With no usable history, review the full release. Follow-up scope limits exploratory review only. Run **all** mandatory checks on the candidate every time.

### 2. Run Antigravity and Codex in parallel on the exact same prompt

In the **same turn**, launch both independent reviewers with the **exact same `<prompt_file>` contents** (do not add extra hints, biases, or mention the other reviewer):

1. **Antigravity reviewer (your existing Antigravity subscription)**:
   Call `invoke_subagent`:
   - `TypeName`: `"self"`
   - `Role`: `"Web Release Reviewer (Antigravity)"`
   - `Prompt`: exact verbatim contents of `<prompt_file>`

2. **Codex reviewer (your existing Codex subscription)**:
   Call `run_command` with `WaitMsBeforeAsync: 500` (background task) and literal arguments (no shell variables or chaining):
   ```bash
   python3 /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend/.agents/skills/web-release-review/scripts/run_codex_review.py --cwd /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend --prompt-file <prompt_file> --output <codex_output>
   ```
   Try sandboxed first; if blocked because Codex needs `~/.codex/auth.json` and network access, retry the exact same command with `BypassSandbox: true` and identical `toolSummary`.

After launching both, run the coordinator-owned pre-deploy checks once (or wait for both reviewers first if you prefer sequential execution):

### 2b. Coordinator-owned pre-deploy verification (once, read-only)

Run these commands in `/Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend` without modifying repository files or `dist/`:

1. **ESLint & critical-system boundaries (read-only)**:
   ```bash
   npm run lint:check
   ```
2. **Unit tests**:
   ```bash
   npm test
   ```
3. **Read-only TypeScript check** (avoids writing `.tsbuildinfo`):
   ```bash
   npx vue-tsc -p tsconfig.app.json --composite false --incremental false --noEmit
   ```
4. **Temp-dir production Vite build check** (verifies Rollup bundling and `vite.config.ts` production guards without touching `dist/` or uploading Sentry sourcemaps):
   ```bash
   env -u SENTRY_AUTH_TOKEN npx vite build --outDir /tmp/mopiq-web-build-check && rm -rf /tmp/mopiq-web-build-check
   ```
5. **Local Playwright public smoke tests** (public signup + light/dark canvas + languages + media/pricing + mocked Premium > 3 GB `.apkg` hard-limit `e2e/apkg-over-3gb.spec.ts`; does NOT create live accounts or touch Paddle sandbox):
   ```bash
   npm run test:e2e
   ```
   - Report failures or environment blockers accurately; never modify code or tests to make a check pass.
   - If the diff significantly changes account lifecycle or Paddle billing, note in your warnings whether the opt-in live suites (`npm run test:e2e:live` or `npm run test:e2e:paddle-sandbox`) should be run before deploying — do not run them automatically without user approval.
6. **Pre-release Production APKG E2E Gate (Mandatory, Release-only — never run in ordinary dev)**:
   - Run the full 12-scenario live production APKG, Postgres Card CRUD, Premium Study Day, Free Quota Unlock, `@CORE-020` 100-Question Quiz, Library Decks/Folders, Library Folder Sorting & Browse Bulk/Card Viewer Actions E2E suite against the production Firebase/Supabase/Cloud Run backend using the `E2E_GRANT_TEST_PREMIUM_SECRET_FILE` acquired in Step 0 (requires `e2e/anki-rendering/Mopiq-Anki-Rendering-Corpus.apkg`, `~/Downloads/Captain Hook Anki Deck.apkg`, `E2E_GRANT_TEST_PREMIUM_SECRET` / `E2E_GRANT_TEST_PREMIUM_SECRET_FILE`, and Premium credentials `E2E_ANKI_EMAIL` + `E2E_ANKI_PASSWORD`, `E2E_STORAGE_STATE`, or `E2E_MANUAL_LOGIN=1` if needed for scenarios 3–4; pass `E2E_BASE_URL=https://mopiq.app` in Phase B to re-verify live Hosting after deploy):
     ```bash
     E2E_GRANT_TEST_PREMIUM_SECRET_FILE=<secret_file_from_step_0> npm run test:e2e:release-prod
     ```
   - All **12 scenarios** are mandatory before every web release:
     1. **Free user — succeeds (within Free limit)**: creates & deletes a disposable Free account, imports `Mopiq-Anki-Rendering-Corpus.apkg` (49 cards), verifies Deck Detail, online `browse_deck_cards_v2` search, Card Viewer, Study 1 card + `bulk_sync` rating persistence, and deletes the temporary deck.
     2. **Free user — blocked without paying (over Free limit)**: creates & deletes a disposable Free account, attempts to import `Captain Hook Anki Deck.apkg` (271.2 MB / 7,001 cards), verifies server rejection (`anki_file_too_large_free` with 0 upload chunks or `anki_too_many_free` with zero leaked deck), verifies the Design 1B Mopiq Plus limit UI (`This deck needs Mopiq Plus`, limit meter card, `Upgrade to Mopiq Plus` → `/pricing`), and deletes the disposable account.
     3. **Premium user — succeeds over Free limit**: signs into the Premium account, imports `Captain Hook Anki Deck.apkg` (271.2 MB / 7,001 cards), verifies multi-chunk resumable upload + Cloud Run import to `Deck imported!`, 7,001 cards, online Browse/Search, Card Viewer, Study 1 card + `bulk_sync` rating persistence, and deletes the temporary deck from production.
     4. **Premium user — blocked over 3 GB hard limit**: signs into the Premium account, picks a 4.2 GB sparse `.apkg`, verifies the `3 GB` Premium cap and upfront hard-limit screen (`Limit exceeded`, `Deck exceeds the 3 GB limit`, `Split into multiple decks:`, zero Anki mentions, no Plus CTA), verifies 0 upload traffic and `log_apkg_import_limit_event_v1` RPC payload with exact `sha256_sample_v1` content hash, and resets via `Choose another file`.
     5. **`@CORE-027` (Captain Hook Premium — Import + Browse Search `"appear"` & Filters)**: imports `Captain Hook Anki Deck.apkg` (7,001 cards), verifies subdeck hierarchy + Basic/Cloze/Image Occlusion rendering with loaded images in Card Viewer, searches `"appear"` (45 cards), flags 2 matching cards (**Important** + **Review later**) and studies them via Custom Study (**Good** + **Hard**), verifies every Browse filter individually and combined (Card Status **Studied**/**New**, Last Answer **Good**/**Hard**, **Flagged cards only** + **Important**, **Contains Image**, Subdeck `3 - Mr. Pankow P/S`, and multi-filter intersections), clears filters/search to restore all 7,001 cards, and deletes the temporary deck.
     6. **Postgres Card CRUD (`e2e/card-crud-postgres-prod.live.spec.ts`)**: creates & deletes a disposable account, seeds a 10-card Modern Postgres deck (`C01`–`C10`), performs 5 UI additions (`N01`–`N05`, including Unicode/`&`), 3 UI edits (`C01`, `C02`, and newly added `N01`), and 3 UI deletions (untouched `C03`, edited `C02`, and newly added `N02`), reloads the page, and verifies exact surviving cards (12), tombstones/removals, and `card_count === 12` in prod Supabase (`get_user_deck`, `browse_deck_cards_v2`, `cards_static`).
     7. **Premium Full Study Day → Daily Goal Achieved → Session Complete (`e2e/premium-study-day-complete-prod.live.spec.ts`)**: creates & deletes a disposable prod user granted `anki_premium` via `e2e_grant_test_premium_v1` (`has_paid_access === true`), seeds a 16-card Postgres deck, completes all 32 Good reviews across study checkpoints without hitting the 30-card free daily cap, verifies **Daily goal achieved** (`Memory locked in`, `+15 EXP`, `16 cards studied`), taps **Get bonus** → reaches **Session complete**, and confirms `experience === 180` and `last_daily_bonus_claimed` persisted in prod Supabase.
     8. **Free Daily Quota → RevenueCat Webhook Unlock (`e2e/free-quota-unlock-prod.live.spec.ts`)**: creates & deletes a disposable Free prod user with a 10-card Postgres deck and 28/30 seeded daily reviews, grades 2 cards to hit the 30/30 daily free study limit mid-session, grants `anki_premium` via `e2e_grant_test_premium_v1` (verified via prod `revenuecat_webhook` setting `has_paid_access === true`), and confirms the web app unlocks and continues studying past 30.
     9. **`@CORE-020` 100-Question Custom Quiz (`e2e/quiz-100-prod.live.spec.ts`)**: creates & deletes a disposable Premium prod user (`e2e_grant_test_premium_v1`), seeds a 150-card Modern Postgres deck (`Quiz 100 Mastery`), and creates & completes a 100-question custom quiz without UI hangs.
     10. **Library Decks & Top-Level Folders CRUD, Search, Move & Reload (`e2e/library-decks-folders-prod.live.spec.ts`)**: creates & deletes a disposable prod user with an empty library, runs full 7-phase Deck & Top-Level Folder CRUD, moves decks root → folder and between folders, verifies folder/nested-deck/stale-name search and full page reloads, moves decks back to "Not in a folder", and verifies final state + version history in prod Supabase (`get_library_organization`).
     11. **Postgres Browse Bulk Actions (>=20 Cards) & Card Viewer Single-Card Actions (`e2e/browse-and-viewer-actions-postgres-prod.live.spec.ts`)**: creates & deletes disposable prod users to test all Browse multi-select actions on >=20 cards (add 2 flags, move to subdeck, clone/copy, reverse/invert, move to another deck, bulk delete + reload) and single-card Card Viewer actions (add 2 flags, move to subdeck, move to another deck, delete + reload), verifying exact surviving rows, `subdeck_id`, reversed fields, tombstones, `card_count`, and personal study flags in prod Supabase (`get_user_deck`, `cards_static`, `get_personal_study_v1`).
     12. **Library Folder Sorting, Pinning & Drag Reordering (`e2e/library-folder-sorting-prod.live.spec.ts`)**: mirrors iOS `LibraryFoldersUITests` folder ordering tests across disposable prod users — tests inline & menu pinning, Move up/down, drag-and-drop reorder within and across the pinned/unpinned boundary, reload persistence, natural numeric `Name (A–Z)` sorting (`Chapter 2` before `Chapter 10`, pin buttons hidden), `Last updated` bubbling renamed folders to the top, `Date created`, and restoring exact `Custom` order + pins.
   - Any failure here is a **Blocker** (`Hold`); if `Captain Hook Anki Deck.apkg` or Premium test credentials (`E2E_GRANT_TEST_PREMIUM_SECRET` / account) are not provided in the environment, request them or flag this check as **Unverified / Blocked** (`Hold`) rather than silently skipping.

Wait for both reviewers and any background check to finish before comparing (do not poll).

### 3. Collect both reports

When both have finished:
- Read the Antigravity subagent's report from its message.
- Read `<codex_output>` (and if Codex failed or timed out, inspect `codex_meta.json` / `codex_stderr.log`, record the reviewer coverage gap, and continue verifying Antigravity's report).

### 4. Compare & independently verify (anti-hallucination pass)

Apply the rendered prompt’s release decision filter again, including to coordinator findings. Independently try to disprove each candidate. Agreement or a file reference alone cannot establish impact. Keep the comparison, refutations and optional coverage gaps in the run directory. Use the same short root-cause ID across runs. Recheck every open item even if neither reviewer mentions it. Preserve explicit user dismissals unless material new evidence warrants reopening.

1. **Normalize & compare** every finding from both reports into:
   - **Agreed** (flagged by both Antigravity and Codex)
   - **Antigravity only**
   - **Codex only**
   - **Disputed** (different severity or conflicting root cause)
2. **Verify against ground truth**:
   - Inspect the exact referenced `file:line`, `git diff`, `vite.config.ts`, `firebase.json`, `src/main.ts`, `src/analytics.js`, `SENTRY_FIXES.md`, and Supabase/Firebase backend files directly for every finding (especially single-reviewer findings, blockers, and disagreements).
   - Re-run `check_web_i18n.mjs` if either reviewer disagreed on localization gaps.
   - Cross-check any Sentry claim (or cover Sentry if Codex lacked Sentry MCP) directly via `sentry_sentry` MCP (`xavier-pedrals-camprubi` / `mopiq-web`) and `SENTRY_FIXES.md`. Do not keep a duplicate "Sentry unavailable" warning from Codex if Antigravity/coordinator successfully checked Sentry!
   - Confirm each finding is genuinely in scope of the deploy diff (or an active backend/production blocker), not an untouched pre-existing nit or hallucinated symbol/line — including diff→telemetry warnings (omit expected offline, user-cancelled, or benign empty states).
   - Fold confirmed failures or blockers from Step 2b (`lint:check`, unit tests, type-check, temp prod build, Playwright smoke) into verified findings without duplicating reviewer findings.
   - For every verified bug (and any reproducible bug-type blocker), verify or label as inferred the concrete user-facing **Repro steps** against the actual UI/code flow; if it cannot be reliably reproduced manually (e.g., async/concurrency race, timing-dependent issue, or pure config/contract break), note why briefly instead of guessing.
   - Verify final `git status --short` matches the initial snapshot from Step 1 so Phase A left all repository files and staging state untouched.
   - Mark each finding **Verified**, **Refuted / Hallucinated** (with exact counter-evidence), or **Unverified / Blocked**.

### 5. Decide and report

- **Hold** for any verified blocker, failed mandatory check or unverified required prerequisite. Distinguish actual defects from blocked checks, including setup, test infrastructure and unavailable backend verification. A missing optional tool is a coverage note. Never claim a check passed without evidence.
- Give a one-line **Deploy** verdict when clear. Reserve **Deploy with warnings** for verified material nonblocking issues. Default to a verdict and one short bullet per actionable root cause. Include every blocker. Aim for under 120 words, expanding only for critical evidence or requested detail.
- Include impact, evidence (`path:line`, failing check or event) and next action. For product bugs retain one short **Repro steps** line, clearly distinguishing observed from inferred steps. Include decisive static proof for contract issues. On rechecks summarize resolved count and remaining or genuinely new issues. Omit tool chatter, source tags, dismissed items and reviewer comparisons from chat.
- Include any required deployment order and whether local changes will ship. Keep optional sourcemap status in the private notes. Never claim a publication or upload without verifying it.

After verification, save a private `<run_dir>/decision.json` for subsequent runs. Use `{"complete":true,"open":[],"dismissed":[],"resolved":[]}` with short entries for each relevant issue (stable ID, affected path, trigger, impact and evidence or dismissal reason). Carry unresolved and previously dismissed decisions forward. Exclude secrets, user data and raw logs. Set complete only for finished reviews of a stable candidate, including a finished Hold. An interrupted run, missing independent review or changing checkout must not become a baseline. History never authorizes release or bypasses a required check.

#### Approval Gate
   - If verdict is `Hold`, stop and list the blockers to fix first.
   - If verdict is `Deploy` or `Deploy with warnings`, show the exact Phase B command (`npm run build && firebase deploy --only hosting` to `https://mopiq.app`) and ask explicitly: **"Reply to proceed with deploying to `https://mopiq.app` and running live smoke checks, or stop here if you'll deploy manually."**

**Stop here and wait for the user's explicit reply.**

---

## Phase B — Guided Immediate Deploy & Live Smoke (Only After Explicit User Approval)

Run Phase B **only** when the user explicitly confirms deployment in their reply.

### 6. Build & deploy to Firebase Hosting (`--only hosting`)

Run from `/Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend`:

```bash
npm run build && firebase deploy --only hosting
```

- Always pass `--only hosting` so Firebase Functions or rules are never deployed unintentionally.
- Record the deployed commit SHA (`git rev-parse --short HEAD`) and UTC timestamp.
- Never claim the deploy succeeded without verifying `Deploy complete!` from Firebase CLI.

### 7. Immediate live smoke & Sentry check

Right after `firebase deploy --only hosting` completes:

1. **Live HTTP headers & rewrites check** (read-only):
   ```bash
   curl -sfI https://mopiq.app/
   curl -sfI https://mopiq.app/.well-known/apple-app-site-association
   curl -sfI https://mopiq.app/offer/
   ```
   Confirm `200`, `Content-Type: application/json` on `apple-app-site-association`, and `Cache-Control: no-store` + `X-Robots-Tag: noindex, nofollow` on `/offer/`.
2. **Live Playwright public smoke against production** (read-only; creates no accounts):
   ```bash
   E2E_BASE_URL=https://mopiq.app npx playwright test e2e/landing.spec.ts --project=chromium
   ```
3. **Sentry quick check**: query `mopiq-web` via `sentry_sentry` MCP for any immediate post-deploy error spike.

### 8. Final deploy handoff

Report concisely:
- Deployed revision (`<sha>` at `<UTC timestamp>`, plus whether working-tree edits were included) and live smoke results (`curl` headers + live Playwright `landing.spec.ts` + Sentry check).
- Reminder of instant rollback path if needed (`Firebase Console → Hosting → Release history → Roll back`).
- If any `SENTRY_FIXES.md` rows were `attempted` in this deploy, remind the user (or offer) to update them to `deployed` with the UTC timestamp.
- Offer to create a lightweight local baseline tag (e.g. `git tag web-deploy-YYYYMMDD-HHMM`) if the user wants the next `web-release-review` run to diff cleanly from this exact deploy (do not create or push tags without asking).
