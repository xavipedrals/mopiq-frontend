#!/usr/bin/env python3
"""Prepare an identical rendered Website pre-deploy review prompt for Antigravity and Codex."""

from __future__ import annotations

import argparse
from datetime import datetime
import json
from pathlib import Path
import secrets
import subprocess
import sys


SKILL_DIR = Path(__file__).resolve().parents[1]
PROMPT_TEMPLATE = SKILL_DIR / "references" / "review_prompt.md"
RESOLVER_SCRIPT = SKILL_DIR / "scripts" / "resolve_release_base.py"
DEFAULT_WEB_REPO = Path("/Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend")
DEFAULT_SUPABASE_REPO = Path("/Users/xavierpedralscamprubi/iosProjects/anki-server/anki-supabase-local")
DEFAULT_FIREBASE_REPO = Path("/Users/xavierpedralscamprubi/iosProjects/anki-server/anki-firebase-functions")


def run_capture(cmd: list[str], cwd: Path) -> str:
    proc = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    if proc.returncode != 0:
        msg = (proc.stderr or proc.stdout or "command failed").strip()
        raise SystemExit(msg)
    return proc.stdout


def parse_kv(output: str) -> dict[str, str]:
    data: dict[str, str] = {}
    for line in output.splitlines():
        if ":" in line:
            key, val = line.split(":", 1)
            data[key.strip()] = val.strip()
    return data


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Resolve web deploy baseline and render the shared review prompt."
    )
    parser.add_argument(
        "--repo",
        type=Path,
        default=DEFAULT_WEB_REPO,
        help=f"Website repository path (default: {DEFAULT_WEB_REPO})",
    )
    parser.add_argument(
        "--base",
        help="Optional explicit base ref/commit override",
    )
    parser.add_argument(
        "--supabase-repo",
        type=Path,
        default=DEFAULT_SUPABASE_REPO,
        help="Supabase repository path",
    )
    parser.add_argument(
        "--firebase-repo",
        type=Path,
        default=DEFAULT_FIREBASE_REPO,
        help="Firebase Functions repository path",
    )
    parser.add_argument("--full", action="store_true", help="Start a fresh review, ignoring prior decisions")
    args = parser.parse_args()

    res_cmd = [sys.executable, str(RESOLVER_SCRIPT), "--repo", str(args.repo.resolve())]
    if args.base:
        res_cmd.extend(["--base", args.base])
    info = parse_kv(run_capture(res_cmd, cwd=args.repo.resolve()))

    repo = Path(info["repo"])
    template = PROMPT_TEMPLATE.read_text(encoding="utf-8")
    replacements = {
        "{{REPO_ROOT}}": str(repo),
        "{{SKILL_DIR}}": str(SKILL_DIR),
        "{{CURRENT_BRANCH}}": info["current"],
        "{{HEAD_INFO}}": info["head"],
        "{{BASE_REF}}": info["base"],
        "{{BASE_SHA}}": info["base_sha"],
        "{{BASE_MODE}}": info["mode"],
        "{{COMPARE_SUMMARY}}": info["compare"],
        "{{COMMITTED_COUNT}}": info["committed_delta"],
        "{{WORKING_TREE_DIRTY}}": info["working_tree_dirty"],
        "{{LAST_HOSTING_CACHE}}": info.get("last_hosting_deploy_cache", "none"),
        "{{SENTRY_ENV_STATUS}}": info.get("sentry_env", "unknown"),
        "{{SUPABASE_REPO}}": str(args.supabase_repo.resolve()),
        "{{FIREBASE_REPO}}": str(args.firebase_repo.resolve()),
    }
    rendered = template
    for key, value in replacements.items():
        rendered = rendered.replace(key, value)

    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    run_dir = Path("/tmp") / f"mopiq-release-review-web-{stamp}-{secrets.token_hex(2)}"
    run_dir.mkdir(mode=0o700)
    prompt_file = run_dir / "prompt.md"
    codex_output = run_dir / "codex_report.md"
    meta_file = run_dir / "meta.json"

    prompt_file.write_text(rendered, encoding="utf-8")
    meta = {
        "platform": "web",
        "repo": str(repo),
        "current_branch": info["current"],
        "base_ref": info["base"],
        "base_sha": info["base_sha"],
        "base_mode": info["mode"],
        "head_info": info["head"],
        "committed_count": int(info["committed_delta"]),
        "working_tree_dirty": info["working_tree_dirty"] == "yes",
        "last_hosting_deploy_cache": info.get("last_hosting_deploy_cache", "none"),
        "sentry_env": info.get("sentry_env", "unknown"),
        "prompt_file": str(prompt_file),
        "codex_output": str(codex_output),
    }
    meta_file.write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")

    # Use the same release history rules across all three local checkouts.
    helper = Path("/Users/xavierpedralscamprubi/iosProjects/mopiq/customScripts/release_review_scope.py")
    if helper.is_file():
        subprocess.run(
            [sys.executable, str(helper), str(run_dir), str(args.supabase_repo),
             str(args.firebase_repo), *(["--full"] if args.full else [])],
            check=True,
        )
    else:
        print("No shared review history helper. Using full review.", file=sys.stderr)

    print(f"run_dir: {run_dir}")
    print(f"prompt_file: {prompt_file}")
    print(f"codex_output: {codex_output}")
    print(f"repo: {repo}")
    print(f"current: {info['current']}")
    print(f"base: {info['base']} ({info['base_sha']}, mode={info['mode']})")
    print(f"head: {info['head']}")
    print(f"committed_delta: {info['committed_delta']}")
    print(f"working_tree_dirty: {info['working_tree_dirty']}")
    print(f"last_hosting_deploy_cache: {info.get('last_hosting_deploy_cache', 'none')}")
    print(f"sentry_env: {info.get('sentry_env', 'unknown')}")


if __name__ == "__main__":
    main()
