#!/usr/bin/env python3
"""Smart release-baseline resolver for Mopiq web (anki-frontend) immediate deploys."""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
import os
from pathlib import Path
import subprocess
import sys


def git(repo: Path, *args: str, check: bool = True) -> subprocess.CompletedProcess[str]:
    proc = subprocess.run(
        ["git", *args],
        cwd=repo,
        capture_output=True,
        text=True,
    )
    if check and proc.returncode != 0:
        msg = (proc.stderr or proc.stdout or "git failed").strip()
        raise SystemExit(f"error: {msg}")
    return proc


def repo_root(start: Path) -> Path:
    return Path(git(start, "rev-parse", "--show-toplevel").stdout.strip())


def ref_exists(repo: Path, ref: str) -> bool:
    return git(repo, "rev-parse", "--verify", f"{ref}^{{commit}}", check=False).returncode == 0


def latest_web_deploy_tag(repo: Path) -> str | None:
    proc = git(
        repo,
        "tag",
        "--list",
        "web-deploy-*",
        "--sort=-creatordate",
        check=False,
    )
    if proc.returncode != 0:
        return None
    tags = [line.strip() for line in proc.stdout.splitlines() if line.strip()]
    return tags[0] if tags else None


def resolve_base(repo: Path, explicit: str | None) -> tuple[str, str, str]:
    current = git(repo, "rev-parse", "--abbrev-ref", "HEAD").stdout.strip()
    dirty = bool(git(repo, "status", "--short").stdout.strip())

    if explicit:
        if not ref_exists(repo, explicit):
            raise SystemExit(f"error: explicit base ref '{explicit}' does not exist")
        return explicit, "explicit", f"{explicit} -> {current}"

    deploy_tag = latest_web_deploy_tag(repo)
    if deploy_tag:
        ahead = int(git(repo, "rev-list", "--count", f"{deploy_tag}..HEAD").stdout.strip())
        if ahead > 0:
            return deploy_tag, "deploy-tag", f"{deploy_tag} -> {current} ({ahead} commits)"
        if dirty:
            return "HEAD", "working-tree-at-deploy-tag", f"HEAD ({deploy_tag}) + working tree"

    tag_proc = git(repo, "describe", "--tags", "--abbrev=0", "HEAD", check=False)
    if tag_proc.returncode == 0:
        latest_tag = tag_proc.stdout.strip()
        ahead = int(git(repo, "rev-list", "--count", f"{latest_tag}..HEAD").stdout.strip())
        if ahead > 0:
            return latest_tag, "tag", f"{latest_tag} -> {current} ({ahead} commits)"
        if dirty:
            return "HEAD", "working-tree-at-tag", f"HEAD ({latest_tag}) + working tree"
        prev_tag_proc = git(repo, "describe", "--tags", "--abbrev=0", "HEAD~1", check=False)
        if prev_tag_proc.returncode == 0:
            prev_tag = prev_tag_proc.stdout.strip()
            return prev_tag, "previous-tag", f"{prev_tag} -> {latest_tag}"

    for upstream in ("origin/main", "origin/master"):
        if ref_exists(repo, upstream):
            ahead = int(git(repo, "rev-list", "--count", f"{upstream}..HEAD").stdout.strip())
            if ahead > 0:
                return upstream, "upstream-ahead", f"{upstream} -> {current} ({ahead} commits)"
            break

    if dirty:
        return "HEAD", "working-tree", f"HEAD ({current}) + working tree"

    if ref_exists(repo, "HEAD~1"):
        return "HEAD~1", "last-commit", f"HEAD~1 -> HEAD ({current}; working tree clean)"

    raise SystemExit("error: could not resolve a comparison base ref")


def last_hosting_cache_info(repo: Path) -> str:
    fb_dir = repo / ".firebase"
    if not fb_dir.is_dir():
        return "none"
    caches = sorted(fb_dir.glob("hosting.*.cache"), key=lambda p: p.stat().st_mtime, reverse=True)
    if not caches:
        return "none"
    ts = datetime.fromtimestamp(caches[0].stat().st_mtime, tz=timezone.utc)
    return ts.strftime("%Y-%m-%d %H:%M UTC")


def sentry_env_status(repo: Path) -> str:
    env_file = repo / ".env.production.local"
    keys: set[str] = set()
    if env_file.is_file():
        for line in env_file.read_text(encoding="utf-8", errors="ignore").splitlines():
            stripped = line.strip()
            if stripped and not stripped.startswith("#") and "=" in stripped:
                keys.add(stripped.split("=", 1)[0].strip())
    has_dsn = "VITE_SENTRY_DSN" in keys or bool(os.environ.get("VITE_SENTRY_DSN"))
    has_token = "SENTRY_AUTH_TOKEN" in keys or bool(os.environ.get("SENTRY_AUTH_TOKEN"))
    return f"VITE_SENTRY_DSN={'set' if has_dsn else 'missing'}, SENTRY_AUTH_TOKEN={'set' if has_token else 'unset'}"


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Resolve release comparison baseline for Mopiq web."
    )
    parser.add_argument(
        "--repo",
        type=Path,
        default=Path.cwd(),
        help="Directory inside the git repo (default: cwd)",
    )
    parser.add_argument(
        "--base",
        help="Optional explicit base ref/commit override",
    )
    args = parser.parse_args()

    repo = repo_root(args.repo.resolve())
    current = git(repo, "rev-parse", "--abbrev-ref", "HEAD").stdout.strip()
    head_info = git(repo, "log", "-1", "--format=%h %s").stdout.strip()
    base_ref, mode, summary = resolve_base(repo, args.base)
    base_sha = git(repo, "rev-parse", "--short", base_ref).stdout.strip()
    committed_count = git(repo, "rev-list", "--count", f"{base_ref}..HEAD").stdout.strip()
    dirty = bool(git(repo, "status", "--short").stdout.strip())
    hosting_cache = last_hosting_cache_info(repo)
    sentry_status = sentry_env_status(repo)

    print(f"repo: {repo}")
    print(f"current: {current}")
    print(f"head: {head_info}")
    print(f"base: {base_ref}")
    print(f"base_sha: {base_sha}")
    print(f"mode: {mode}")
    print(f"compare: {summary}")
    print(f"committed_delta: {committed_count}")
    print(f"working_tree_dirty: {'yes' if dirty else 'no'}")
    print(f"last_hosting_deploy_cache: {hosting_cache}")
    print(f"sentry_env: {sentry_status}")


if __name__ == "__main__":
    try:
        main()
    except BrokenPipeError:
        sys.exit(0)
