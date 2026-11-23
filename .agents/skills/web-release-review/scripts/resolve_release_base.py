#!/usr/bin/env python3
"""Smart release-baseline resolver for Mopiq web (anki-frontend)."""

from __future__ import annotations

import argparse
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


def version_tuple(branch: str) -> tuple[int, ...] | None:
    prefix = "releases/"
    if not branch.startswith(prefix):
        return None
    parts = branch[len(prefix) :].split(".")
    if not parts or any(not part.isdigit() for part in parts):
        return None
    return tuple(int(part) for part in parts)


def local_release_branches(repo: Path) -> list[str]:
    out = git(
        repo,
        "for-each-ref",
        "--format=%(refname:short)",
        "refs/heads/releases/",
    ).stdout
    return [line.strip() for line in out.splitlines() if line.strip()]


def ref_exists(repo: Path, ref: str) -> bool:
    return git(repo, "rev-parse", "--verify", f"{ref}^{{commit}}", check=False).returncode == 0


def resolve_base(repo: Path, explicit: str | None) -> tuple[str, str, str]:
    current = git(repo, "rev-parse", "--abbrev-ref", "HEAD").stdout.strip()
    dirty = bool(git(repo, "status", "--short").stdout.strip())

    if explicit:
        if not ref_exists(repo, explicit):
            raise SystemExit(f"error: explicit base ref '{explicit}' does not exist")
        return explicit, "explicit", f"{explicit} -> {current}"

    current_version = version_tuple(current)
    if current_version is not None:
        older: list[tuple[tuple[int, ...], str]] = []
        for branch in local_release_branches(repo):
            ver = version_tuple(branch)
            if ver is not None and ver < current_version and branch != current:
                older.append((ver, branch))
        if older:
            prev_ver, prev_branch = max(older)
            prev_txt = ".".join(str(p) for p in prev_ver)
            cur_txt = ".".join(str(p) for p in current_version)
            return prev_branch, "release-branch", f"{prev_txt} < {cur_txt}"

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

    print(f"repo: {repo}")
    print(f"current: {current}")
    print(f"head: {head_info}")
    print(f"base: {base_ref}")
    print(f"base_sha: {base_sha}")
    print(f"mode: {mode}")
    print(f"compare: {summary}")
    print(f"committed_delta: {committed_count}")
    print(f"working_tree_dirty: {'yes' if dirty else 'no'}")


if __name__ == "__main__":
    try:
        main()
    except BrokenPipeError:
        sys.exit(0)
