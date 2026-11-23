---
name: web-release-review
description: >-
  Runs a dual Antigravity + Codex website release review on Mopiq web
  (anki-frontend) checking diff bugs, unit tests, read-only TypeScript checks,
  14-locale i18n coverage, Supabase/Firebase backend compatibility, ship checks,
  and Sentry errors, then compares both reports, verifies findings against real
  code/tools to catch hallucinations, and recommends the best course of action.
  Use only when the user explicitly asks to run the website/web release review
  or invokes web-release-review.
disable-model-invocation: true
---

# Website Release Review (Dual Antigravity + Codex)

## Gate & Hard Boundary

- If the current user message did not explicitly ask to run this review, stop and do nothing. Explicit asks are `/web-release-review`, "run the web release review", "run the website release review", or a direct request to use `web-release-review`.
- Do not start because the user asked a general question about the website, bugs, i18n, or deployments.
- **Read-only only.** Neither the coordinator nor either reviewer may edit repository files, fix bugs, run `npm run lint` (`--fix`) or `npm run build`, stage (`git add`), commit, push, apply migrations, or deploy.

## Workflow

Run all steps from the chat the user spawned.

### 1. Prepare the identical review prompt

Run the preparation script once (sandboxed) to resolve the baseline (`releases/*` > tag > `origin/main` ahead > `HEAD` working tree, or explicit `--base`) and render one shared prompt file under `/tmp`:

```bash
python3 /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend/.agents/skills/web-release-review/scripts/prepare_review.py --repo /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend
```

If the user specified an explicit comparison ref/commit, append `--base <ref>`. If the script fails, stop and report the error.

Read the rendered `<prompt_file>` printed by the script so you have its exact verbatim text.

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

After launching both, **stop calling tools** and wait for reactive wakeup. Do not poll. If one finishes before the other, wait for the second notification before comparing.

### 3. Collect both reports

When both have finished:
- Read the Antigravity subagent's report from its message.
- Read `<codex_output>` (and if Codex failed or timed out, inspect `codex_meta.json` / `codex_stderr.log`, note Codex's failure clearly as a warning, and continue verifying Antigravity's report).

### 4. Compare & independently verify (anti-hallucination pass)

Do NOT blindly trust either report. Directly verify findings before recommending action:

1. **Normalize & compare** every finding from both reports into:
   - **Agreed** (flagged by both Antigravity and Codex)
   - **Antigravity only**
   - **Codex only**
   - **Disputed** (different severity or conflicting root cause)
2. **Verify against ground truth**:
   - Inspect the exact referenced `file:line`, `git diff`, `vite.config.ts`, `firebase.json`, and Supabase/Firebase backend files directly for every finding (especially single-reviewer findings, blockers, and disagreements).
   - Re-run `check_web_i18n.mjs`, `npm test`, or `npx vue-tsc -p tsconfig.app.json --composite false --incremental false --noEmit` if either reviewer disagreed on localization, test, or type-check findings.
   - Cross-check any Sentry claim (or cover Sentry if Codex lacked Sentry MCP) directly via `sentry_sentry` MCP (`xavier-pedrals-camprubi` / `mopiq-web`). Do not keep a duplicate "Sentry unavailable" warning from Codex if Antigravity/coordinator successfully checked Sentry!
   - Confirm each finding is genuinely in scope of the release diff (or an active backend/production blocker), not an untouched pre-existing nit or hallucinated symbol/line.
   - Mark each finding **Verified**, **Refuted / Hallucinated** (with exact counter-evidence), or **Unverified / Blocked**.

### 5. Present the final synthesis in this chat

Respond directly in the user's spawned chat with a concise, decision-ready report:

1. **Verdict & Best Course of Action**: Clear recommendation (`Ship`, `Ship with warnings`, or `Hold — fix blockers first`) and prioritized concrete actions (including required backend deployment order if unapplied migrations/functions were flagged), based ONLY on verified findings.
2. **Verified Findings** (ordered Blocker → Bug → Warning; omit empty categories; tag each with `[Both]`, `[Antigravity]`, or `[Codex]`):
   - `- **Blocker — Title** [Source] (`path:line`) — verified impact and recommended fix/action.`
3. **Reviewer Comparison & Verification Notes** (keep brief):
   - Key differences between Antigravity and Codex (unique verified catches, resolved severity disagreements).
   - Any **Refuted / Hallucinated** claims discarded during verification, with 1-line counter-evidence.
   - Any checks genuinely blocked across both reviewers and coordinator.

If both reviewers and verification find nothing actionable, state clearly that both reviewers agreed the release is clean, or reply concisely with `Ship — no unresolved issues found.`
