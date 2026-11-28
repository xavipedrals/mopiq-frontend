#!/usr/bin/env python3
"""Antigravity lifecycle hook enforcing Mopiq Web's Critical Systems guardrails."""

from __future__ import annotations

import fnmatch
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parents[2]
REGISTRY_PATH = REPO_ROOT / "docs" / "critical-systems" / "registry.json"
CODE_EXTENSIONS = {".js", ".ts", ".vue", ".mjs", ".cjs", ".sql"}
READ_TOOL_NAMES = {"read_file", "view_file", "open_file"}


def emit(obj: dict[str, Any]) -> None:
    sys.stdout.write(json.dumps(obj) + "\n")
    sys.stdout.flush()


def load_registry() -> dict[str, Any]:
    if not REGISTRY_PATH.is_file():
        return {"exemptPathGlobs": [], "domains": []}
    with REGISTRY_PATH.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def glob_match(rel_path: str, pattern: str) -> bool:
    rel_path = rel_path.lstrip("/")
    pattern = pattern.lstrip("/")
    if "**" not in pattern:
        return fnmatch.fnmatch(rel_path, pattern)
    regex_parts: list[str] = ["^"]
    i = 0
    n = len(pattern)
    while i < n:
        if pattern[i : i + 3] == "**/":
            regex_parts.append("(?:.*/)?")
            i += 3
        elif pattern[i : i + 2] == "**":
            regex_parts.append(".*")
            i += 2
        elif pattern[i] == "*":
            regex_parts.append("[^/]*")
            i += 1
        elif pattern[i] == "?":
            regex_parts.append("[^/]")
            i += 1
        else:
            regex_parts.append(re.escape(pattern[i]))
            i += 1
    regex_parts.append("$")
    return re.match("".join(regex_parts), rel_path) is not None


def is_exempt(rel_path: str, registry: dict[str, Any]) -> bool:
    return any(glob_match(rel_path, pat) for pat in registry.get("exemptPathGlobs", []))


def to_repo_relative(raw_path: str) -> str | None:
    if not raw_path:
        return None
    candidate = Path(raw_path)
    candidate = (REPO_ROOT / candidate).resolve() if not candidate.is_absolute() else candidate.resolve()
    try:
        return candidate.relative_to(REPO_ROOT).as_posix()
    except ValueError:
        return None


def match_domains(rel_path: str, content: str, registry: dict[str, Any]) -> list[dict[str, Any]]:
    if is_exempt(rel_path, registry):
        return []
    ext = Path(rel_path).suffix.lower()
    check_content = bool(content) and ext in CODE_EXTENSIONS
    matched: list[dict[str, Any]] = []
    for domain in registry.get("domains", []):
        path_hit = any(glob_match(rel_path, pat) for pat in domain.get("pathGlobs", []))
        content_hit = False
        if not path_hit and check_content:
            for pattern in domain.get("contentPatterns", []):
                if re.search(pattern, content):
                    content_hit = True
                    break
        if path_hit or content_hit:
            matched.append(domain)
    return matched


def read_contracts_in_transcript(transcript_path: str | None, contract_docs: set[str]) -> set[str]:
    if not transcript_path or not contract_docs:
        return set()
    path = Path(transcript_path)
    if not path.is_file():
        return set()
    found: set[str] = set()
    try:
        with path.open("r", encoding="utf-8", errors="ignore") as fh:
            for line in fh:
                if not any(doc in line for doc in contract_docs):
                    continue
                try:
                    record = json.loads(line)
                except json.JSONDecodeError:
                    continue
                tool_calls = record.get("tool_calls") or record.get("toolCalls") or []
                for call in tool_calls:
                    if not isinstance(call, dict):
                        continue
                    name = str(call.get("name") or call.get("tool_name") or "").lower()
                    if name in READ_TOOL_NAMES or "read_file" in name or "view_file" in name:
                        serialized = json.dumps(call)
                        for doc in contract_docs:
                            if doc in serialized:
                                found.add(doc)
                step_type = str(record.get("type") or "").upper()
                if "VIEW_FILE" in step_type or "READ_FILE" in step_type:
                    for doc in contract_docs:
                        if doc in line:
                            found.add(doc)
                if len(found) == len(contract_docs):
                    break
    except OSError:
        return set()
    return found


def handle_pre_tool_use(payload: dict[str, Any], registry: dict[str, Any]) -> dict[str, Any]:
    args = (payload.get("toolCall") or {}).get("args") or {}
    raw_path = args.get("Path") or args.get("TargetFile") or args.get("path") or ""
    rel_path = to_repo_relative(str(raw_path))
    if not rel_path:
        return {"decision": "allow"}
    content = "\n".join(
        str(args.get(k) or "") for k in ("Replacement", "Content", "ReplacementContent") if args.get(k)
    )
    matched = match_domains(rel_path, content, registry)
    if not matched:
        return {"decision": "allow"}
    required_docs = {d["contractDoc"] for d in matched if d.get("contractDoc")}
    already_read = read_contracts_in_transcript(payload.get("transcriptPath"), required_docs)
    unread = [d for d in matched if d.get("contractDoc") and d["contractDoc"] not in already_read]
    if not unread:
        return {"decision": "allow"}
    return {
        "decision": "deny",
        "reason": (
            f"CRITICAL SYSTEM GUARD [{', '.join(d['id'] for d in unread)}]: Before editing `{rel_path}`, "
            f"read the contract doc(s) first: {', '.join(d['contractDoc'] for d in unread)}. "
            "Verify the single owner, forbidden patterns, and non-negotiable invariants, then retry."
        ),
    }


def changed_web_files() -> list[str]:
    proc = subprocess.run(
        ["git", "status", "--porcelain"],
        cwd=REPO_ROOT,
        capture_output=True,
        text=True,
        timeout=5,
        check=False,
    )
    if proc.returncode != 0:
        return []
    files: list[str] = []
    for line in proc.stdout.splitlines():
        if len(line) < 4:
            continue
        entry = line[3:].strip()
        if " -> " in entry:
            entry = entry.split(" -> ", 1)[1].strip()
        entry = entry.strip('"')
        if entry.startswith("src/") and Path(entry).suffix in CODE_EXTENSIONS:
            files.append(entry)
    return files


def handle_stop(payload: dict[str, Any], registry: dict[str, Any]) -> dict[str, Any]:
    if payload.get("continuationActive"):
        return {}
    if payload.get("terminationReason") not in (None, "", "NO_TOOL_CALL"):
        return {}
    if not changed_web_files():
        return {}
    try:
        proc = subprocess.run(
            ["npm", "run", "lint:check"],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
            timeout=25,
            check=False,
        )
    except (subprocess.TimeoutExpired, FileNotFoundError):
        return {}
    if proc.returncode == 0:
        return {}
    output = (proc.stdout + "\n" + proc.stderr).strip()
    snippet = "\n".join(output.splitlines()[:15])
    return {
        "decision": "continue",
        "reason": (
            "CRITICAL SYSTEM GUARD: `npm run lint:check` failed with Web `src/` changes present. "
            f"Fix all ESLint / boundary violations before finishing:\n{snippet}"
        ),
    }


def main() -> int:
    raw = sys.stdin.read().strip()
    if not raw:
        emit({})
        return 0
    try:
        payload = json.loads(raw)
    except json.JSONDecodeError:
        emit({})
        return 0
    event = payload.get("hookEventName", "")
    registry = load_registry()
    if event == "PreToolUse":
        emit(handle_pre_tool_use(payload, registry))
    elif event == "Stop":
        emit(handle_stop(payload, registry))
    else:
        emit({})
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
