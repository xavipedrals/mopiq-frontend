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
- **Production-only E2E policy:** All E2E tests in this release gate MUST target real production Firebase/Supabase/Paddle backends (zero mocked `page.route()` backend stubs) unless explicitly excepted by the user (only the opt-in Paddle payment checkout test `npm run test:e2e:paddle-sandbox` uses Paddle Sandbox).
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
5. **Unmocked Playwright public smoke tests** (public signup, light/dark canvas, languages, and live production Paddle pricing/entitlement checks — zero mocked routes; does NOT create live accounts or touch Paddle sandbox):
   ```bash
   npm run test:e2e
   ```
   - Report failures or environment blockers accurately; never modify code or tests to make a check pass.
   - If the diff significantly changes account lifecycle or Paddle billing, note in your warnings whether the opt-in live suites (`npm run test:e2e:live` or the explicit Paddle-sandbox exception `npm run test:e2e:paddle-sandbox`) should be run before deploying — do not run them automatically without user approval.
6. **Pre-release Production E2E Gate (Mandatory, Release-only — never run in ordinary dev)**:
   - Run the full **20-scenario** live production E2E suite against the production Firebase/Supabase/Cloud Run backend using the `E2E_GRANT_TEST_PREMIUM_SECRET_FILE` acquired in Step 0 (requires `e2e/anki-rendering/Mopiq-Anki-Rendering-Corpus.apkg`, `~/Downloads/Captain Hook Anki Deck.apkg`, `anki-supabase-local/.local-fixtures/rolando_chem_pre_duplicates_deck.json`, `E2E_GRANT_TEST_PREMIUM_SECRET` / `E2E_GRANT_TEST_PREMIUM_SECRET_FILE`, booted iOS Simulator + Android Emulator for Scenario 20 cross-device sync, and Premium credentials `E2E_ANKI_EMAIL` + `E2E_ANKI_PASSWORD`, `E2E_STORAGE_STATE`, or `E2E_MANUAL_LOGIN=1` if needed for scenarios 3–4; pass `E2E_BASE_URL=https://mopiq.app` in Phase B to re-verify live Hosting after deploy):
     ```bash
     E2E_GRANT_TEST_PREMIUM_SECRET_FILE=<secret_file_from_step_0> npm run test:e2e:release-prod
     ```
   - All **20 scenarios** are mandatory before every web release (100% live production, zero mocks):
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
     13. **Quizlet Magic Import — All 4 Real 50-Card Exports & Format Controls (`e2e/quizlet-import-prod.live.spec.ts`)**: creates & deletes a disposable prod user, tests text-only Quizlet import (expandable 4-step guide, no file input) across all 4 full 50-card Spanish cardiology exports (`Tab+Newline` new deck → `Medicine`, plus `Comma+Semicolon`, `Tab+Semicolon`, and `Comma+Newline` into the existing deck via Card Editor while exercising `Format: Auto-detect` manual override + `Use Auto-detect` reset), records UI video by default, reloads, and verifies 200 cards, `from-quizlet` tags, and preserved unquoted commas (`0,1 mV.`, `II, III y aVF.`, V1/V2 answers) 4× in prod Supabase (`get_user_deck_list_with_meta`, `cards_static`).
     14. **Large-Deck Duplicates Scanner & Fast Batch Deletion — Rolando's 3,250-Card Pre-Duplicates Chemistry Deck (`e2e/deck-duplicates-prod.live.spec.ts`)**: creates & deletes a disposable Premium prod user (`e2e_grant_test_premium_v1`), seeds Rolando's 3,250-card pre-duplicate-cleanup Chemistry Postgres deck from `anki-supabase-local/.local-fixtures/rolando_chem_pre_duplicates_deck.json` (documented in `anki-supabase-local/docs/duplicate-scanner-test-fixtures.md`), runs the live multi-hop `v3` (`deepseek-v4-flash`) `scan_deck_duplicates_v1` scan from Browse → **Duplicates**, verifies Exact (`>= 10`) & Similar (`>= 1`) groups, tests 2-card `KEEP`/`DELETE` swap + single Similar deletion, dismisses 1 Similar group (**Keep all · Not duplicates**), clicks **Clean Exact** (asserting fast `< 20s` batch deletion via `delete_cards_batch_for_caller_v1`), clicks confirmed **Clean All** to reach **No duplicates found** (`< 20s`), records UI video by default, and confirms `cardCount === 3250`, `v3:` fingerprint, `dismissedCount >= 1`, `groups.length === 0`, and `>= 100` tombstoned cards matching `get_user_deck.card_count` in prod Supabase.
     15. **FSRS-6 200-Card Deck + 100 Studied + Browse Sorted by Due (`e2e/fsrs6-200-cards-study-prod.live.spec.ts`)**: creates & deletes a disposable Premium prod user, adds a 200-card deck via Web UI CSV import, switches from default SM-2 to `FSRS-6 (Adaptive)` (`presetId = 3`), studies 100 unique NEW + 10 returning LEARNING cards (110 real UI reviews), audits all 200 cards directly in prod Postgres (`get_deck_study_bundle_v2`), and browses sorted by Review Date scrolling through all due tiers.
     16. **FSRS-6 Production Transition Suite (`e2e/fsrs6-transition-prod.live.spec.ts`)**: runs 4 live production Web tests: (a) Multi-Day Overdue (+30d) boost, Lapse → Relearning (`10m`), & Leech lapse #8; (b) Mid-Deck SM-2 → FSRS-6 (lazy seeding) → SM-2 (`fsrs_*` cleared) switch; (c) Custom / Filtered Study UI (`custom_study_selection_v1` & `custom_study_cards_v2`) on an FSRS-6 deck; (d) Legacy Shipping Client Interop (`bulk_sync` v3 omits `fsrs_*`, clears stale `fsrs_*` to `NULL`, and Web lazily re-seeds).
     17. **Filtered / Custom Study UI (`e2e/filtered-study-prod.live.spec.ts`)**: disposable prod user + real Postgres deck (`Cell Biology`), real prod `custom_study_selection_v1` & `custom_study_cards_v2`, filters to Contains image + Custom limit 2, studies & filters CustomStudyResults.
     18. **On-Demand Targeted Media & Lookahead Cache (`e2e/on-demand-media-prod.live.spec.ts`)**: disposable prod user + 30-card Postgres deck with real PNGs uploaded via prod `upload_deck_media`, observes real prod `get_deck_media_urls` requests (zero mocks) verifying targeted `fileNames` prefetch, light+dark Card Viewer & Study rendering, neighbor lookahead cache hits, and zero downloads of trailing unviewed media.
     19. **WebP Media Optimization Consumption (`e2e/webp-media-optimization-prod.live.spec.ts`)**: disposable prod user + real PNGs uploaded via `upload_deck_media` → observes real original PNG delivery → uploads real WebP + calls real prod `set_deck_media_optimized_for_caller` → reloads Study and verifies transparent real signed `image/webp` delivery without rewriting card HTML and 0 Web optimization write calls.
     20. **FSRS-6 3-Platform Cross-Device Sync & Legacy Interop (`npm run test:e2e:fsrs6-cross-device-prod` → `mopiq/customScripts/run_fsrs6_cross_device_prod_e2e.mjs` + `e2e/fsrs6-cross-device-web-step-prod.live.spec.ts`)**: orchestrates real Web (Playwright), real iOS Simulator, and real Android Emulator on one disposable prod Premium account — Web creates a 5-card deck, enables `FSRS-6 (Adaptive)`, studies all 5 cards, and flushes to prod Postgres; verifies exact `fsrs_stability`/`fsrs_difficulty`/`fsrs_step`/`due_date`; iOS Simulator & Android Emulator both pull the synced deck and verify matching FSRS-6 preset and exact `10 min` (`600s`) Study previews; then sends a real legacy shipping-client `bulk_sync` v3 op (omitting `fsrs_*`), confirms prod Postgres clears `fsrs_*` to `NULL`, and verifies clean lazy re-seeding on subsequent FSRS-6 study + 0 legacy Firebase decks.
   - Any failure here is a **Blocker** (`Hold`); if `Captain Hook Anki Deck.apkg`, booted iOS Simulator / Android Emulator (for Scenario 20), or Premium test credentials (`E2E_GRANT_TEST_PREMIUM_SECRET` / account) are not provided in the environment, request them or flag this check as **Unverified / Blocked** (`Hold`) rather than silently skipping.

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
