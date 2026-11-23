#!/usr/bin/env python3
"""Run Codex non-interactively in read-only sandbox using the user's subscription."""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import shutil
import signal
import subprocess
import sys
import time


EXTRA_BIN_DIRS = (
    "/opt/homebrew/bin",
    "/usr/local/bin",
    ".local/bin",
    ".npm-global/bin",
    ".codex/bin",
)


def build_search_path() -> str:
    home = Path.home()
    parts: list[str] = []
    for entry in EXTRA_BIN_DIRS:
        p = Path(entry) if entry.startswith("/") else home / entry
        parts.append(str(p))
    current = os.environ.get("PATH", "")
    parts.extend(p for p in current.split(":") if p)
    return ":".join(dict.fromkeys(parts))


def find_codex(explicit: str | None) -> str | None:
    if explicit:
        return shutil.which(explicit) or (explicit if Path(explicit).is_file() else None)
    return shutil.which("codex", path=build_search_path())


def codex_version(binary: str, env: dict[str, str]) -> str:
    try:
        proc = subprocess.run(
            [binary, "--version"],
            capture_output=True,
            text=True,
            env=env,
            timeout=15,
        )
        for stream in (proc.stdout, proc.stderr):
            lines = [
                ln.strip()
                for ln in stream.splitlines()
                if ln.strip() and not ln.startswith("WARNING:")
            ]
            if lines:
                return lines[-1][:120]
    except (OSError, subprocess.SubprocessError):
        pass
    return "unknown"


def write_meta(path: Path, payload: dict[str, object]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Execute a read-only Codex release review from a prompt file."
    )
    parser.add_argument("--cwd", type=Path, required=True, help="Target repository root")
    parser.add_argument("--prompt-file", type=Path, required=True, help="Rendered review prompt")
    parser.add_argument("--output", type=Path, required=True, help="Path for Codex final report")
    parser.add_argument("--timeout", type=int, default=900, help="Timeout in seconds (default: 900)")
    parser.add_argument("--model", help="Optional Codex model override (defaults to user config)")
    parser.add_argument("--codex-bin", help="Optional path to codex binary")
    args = parser.parse_args()

    cwd = args.cwd.resolve()
    prompt_file = args.prompt_file.resolve()
    output_path = args.output.resolve()
    output_dir = output_path.parent
    output_dir.mkdir(parents=True, exist_ok=True)
    meta_path = output_dir / "codex_meta.json"
    stdout_log = output_dir / "codex_stdout.log"
    stderr_log = output_dir / "codex_stderr.log"

    if not cwd.is_dir():
        raise SystemExit(f"error: cwd does not exist: {cwd}")
    if not prompt_file.is_file():
        raise SystemExit(f"error: prompt file does not exist: {prompt_file}")

    env = os.environ.copy()
    env["PATH"] = build_search_path()
    codex_home = Path(env.get("CODEX_HOME", str(Path.home() / ".codex")))
    auth_file = codex_home / "auth.json"

    binary = find_codex(args.codex_bin)
    if not binary:
        write_meta(meta_path, {"status": "missing_binary", "output_path": str(output_path)})
        raise SystemExit("error: codex CLI binary not found on PATH")

    if not auth_file.is_file():
        write_meta(meta_path, {"status": "missing_auth", "output_path": str(output_path)})
        raise SystemExit(
            f"error: Codex subscription auth not found at {auth_file}; run `codex login` first"
        )

    prompt_text = prompt_file.read_text(encoding="utf-8")
    output_path.unlink(missing_ok=True)

    command = [
        binary,
        "exec",
        "--sandbox",
        "read-only",
        "--ephemeral",
        "--skip-git-repo-check",
        "-C",
        str(cwd),
        "-o",
        str(output_path),
    ]
    if args.model:
        command.extend(["-m", args.model])
    command.append("-")

    version = codex_version(binary, env)
    started = time.monotonic()

    proc = subprocess.Popen(
        command,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        env=env,
        cwd=cwd,
        start_new_session=True,
    )
    try:
        out_bytes, err_bytes = proc.communicate(
            prompt_text.encode("utf-8"), timeout=args.timeout
        )
    except subprocess.TimeoutExpired as exc:
        try:
            os.killpg(proc.pid, signal.SIGKILL)
        except ProcessLookupError:
            pass
        proc.wait()
        duration = round(time.monotonic() - started, 2)
        stdout_log.write_bytes(exc.output or b"")
        stderr_log.write_bytes(exc.stderr or b"")
        write_meta(
            meta_path,
            {
                "status": "timeout",
                "returncode": -1,
                "duration_seconds": duration,
                "codex_version": version,
                "output_path": str(output_path),
                "stdout_log": str(stdout_log),
                "stderr_log": str(stderr_log),
            },
        )
        raise SystemExit(f"error: codex exec timed out after {args.timeout}s")
    except BaseException:
        try:
            os.killpg(proc.pid, signal.SIGKILL)
        except ProcessLookupError:
            pass
        proc.wait()
        raise

    duration = round(time.monotonic() - started, 2)
    stdout_log.write_bytes(out_bytes or b"")
    stderr_log.write_bytes(err_bytes or b"")

    report_exists = output_path.is_file() and bool(output_path.read_text(encoding="utf-8").strip())
    status = "ok" if proc.returncode == 0 and report_exists else "failed"

    write_meta(
        meta_path,
        {
            "status": status,
            "returncode": proc.returncode,
            "duration_seconds": duration,
            "codex_version": version,
            "output_path": str(output_path),
            "stdout_log": str(stdout_log),
            "stderr_log": str(stderr_log),
        },
    )

    if status != "ok":
        tail = (err_bytes or out_bytes or b"").decode("utf-8", errors="replace").strip()[-1500:]
        sys.stderr.write(f"codex exec failed (rc={proc.returncode}, {duration}s)\n")
        if tail:
            sys.stderr.write(tail + "\n")
        sys.exit(proc.returncode or 1)

    print("status: ok")
    print(f"codex_version: {version}")
    print(f"duration_seconds: {duration}")
    print(f"report: {output_path}")
    print(f"meta: {meta_path}")


if __name__ == "__main__":
    main()
