from __future__ import annotations

import io
import os
import re
import shutil
import subprocess
import urllib.error
import urllib.request
import zipfile
from pathlib import Path, PurePosixPath
from typing import Callable, Optional

from app.config import (
    GIT_CLONE_TIMEOUT_SECONDS,
    GITHUB_API_TIMEOUT_SECONDS,
    MAX_EXTRACTED_BYTES,
    MAX_EXTRACTED_FILES,
    MAX_ZIP_BYTES,
)

GITHUB_REPO_RE = re.compile(
    r"^(?:https?://)?github\.com/(?P<owner>[A-Za-z0-9_.-]+)/(?P<repo>[A-Za-z0-9_.-]+?)(?:\.git)?(?:/(?:tree/(?P<branch>[A-Za-z0-9_./-]+)|.*))?$"
)


class InputValidationError(ValueError):
    """Raised when repository input or archive extraction fails validation."""


class ScanCancelledError(RuntimeError):
    """Raised when a scan is cancelled by the user."""


def parse_github_repo(repo_input: str) -> tuple[str, str, Optional[str]]:
    cleaned = repo_input.strip().rstrip("/")
    match = GITHUB_REPO_RE.match(cleaned)
    if not match:
        raise InputValidationError(
            "Invalid GitHub repository URL. Expected format: github.com/owner/repository"
        )
    owner = match.group("owner")
    repo = match.group("repo")
    branch = match.group("branch")
    if ".." in owner or ".." in repo:
        raise InputValidationError("Invalid GitHub repository path.")
    return owner, repo, branch


def _safe_extract_zip(
    zf: zipfile.ZipFile,
    dest_dir: Path,
    cancel_check: Optional[Callable[[], bool]] = None,
) -> Path:
    dest_root = dest_dir.resolve()
    total_uncompressed = 0
    infos = zf.infolist()

    if len(infos) > MAX_EXTRACTED_FILES:
        raise InputValidationError(
            f"Archive contains too many entries ({len(infos)} > {MAX_EXTRACTED_FILES})."
        )

    for info in infos:
        if cancel_check and cancel_check():
            raise ScanCancelledError("Scan cancelled by user during archive extraction.")

        total_uncompressed += max(0, info.file_size)
        if total_uncompressed > MAX_EXTRACTED_BYTES:
            raise InputValidationError(
                f"Extracted archive exceeds maximum allowed size ({MAX_EXTRACTED_BYTES // (1024 * 1024)} MB)."
            )

        posix_parts = PurePosixPath(info.filename.replace("\\", "/")).parts
        if any(part == ".." for part in posix_parts) or info.filename.startswith(("/", "\\")):
            raise InputValidationError(
                f"Archive contains unsafe path traversal entry: {info.filename}"
            )

        target_path = (dest_root / Path(*posix_parts)).resolve()
        if target_path != dest_root and dest_root not in target_path.parents:
            raise InputValidationError(
                f"Archive entry escapes target workspace: {info.filename}"
            )

        if info.is_dir():
            target_path.mkdir(parents=True, exist_ok=True)
            continue

        target_path.parent.mkdir(parents=True, exist_ok=True)
        with zf.open(info, "r") as src, open(target_path, "wb") as dst:
            shutil.copyfileobj(src, dst)

    return dest_root


def extract_zip_bytes(
    zip_bytes: bytes,
    dest_dir: Path,
    cancel_check: Optional[Callable[[], bool]] = None,
) -> Path:
    if len(zip_bytes) > MAX_ZIP_BYTES:
        raise InputValidationError(
            f"Archive exceeds maximum upload size of {MAX_ZIP_BYTES // (1024 * 1024)} MB."
        )
    if not zip_bytes:
        raise InputValidationError("Uploaded ZIP archive is empty.")

    dest_dir.mkdir(parents=True, exist_ok=True)
    try:
        with zipfile.ZipFile(io.BytesIO(zip_bytes), "r") as zf:
            bad_entry = zf.testzip()
            if bad_entry is not None:
                raise InputValidationError(
                    f"Archive integrity check failed on entry '{bad_entry}'."
                )
            return _safe_extract_zip(zf, dest_dir, cancel_check=cancel_check)
    except zipfile.BadZipFile as exc:
        raise InputValidationError(
            f"Archive extraction failed: malformed ZIP archive ({exc})."
        ) from exc


def fetch_github_repo(
    repo_input: str,
    dest_dir: Path,
    cancel_check: Optional[Callable[[], bool]] = None,
) -> Path:
    owner, repo, branch = parse_github_repo(repo_input)
    clone_url = f"https://github.com/{owner}/{repo}.git"
    dest_dir.mkdir(parents=True, exist_ok=True)

    git_bin = shutil.which("git")
    if git_bin:
        cmd = [git_bin, "clone", "--depth", "1", "--single-branch"]
        if branch:
            cmd.extend(["--branch", branch])
        cmd.extend([clone_url, str(dest_dir)])

        env = os.environ.copy()
        env["GIT_TERMINAL_PROMPT"] = "0"

        try:
            proc = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=GIT_CLONE_TIMEOUT_SECONDS,
                env=env,
            )
            if cancel_check and cancel_check():
                raise ScanCancelledError("Scan cancelled by user during repository clone.")
            if proc.returncode == 0:
                return dest_dir
            git_err = (proc.stderr or proc.stdout or "").strip()
        except subprocess.TimeoutExpired as exc:
            raise InputValidationError(
                f"GitHub clone timed out after {GIT_CLONE_TIMEOUT_SECONDS}s for {owner}/{repo}."
            ) from exc
    else:
        git_err = "git executable not found"

    # Fallback: download repository zipball via GitHub REST API
    zip_url = f"https://api.github.com/repos/{owner}/{repo}/zipball"
    if branch:
        zip_url = f"{zip_url}/{branch}"

    req = urllib.request.Request(
        zip_url,
        headers={
            "User-Agent": "pict-pqc-scanner/1.0",
            "Accept": "application/vnd.github+json",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=GITHUB_API_TIMEOUT_SECONDS) as resp:
            archive_bytes = resp.read(MAX_ZIP_BYTES + 1)
        if len(archive_bytes) > MAX_ZIP_BYTES:
            raise InputValidationError("Repository archive exceeds 50 MB download limit.")
        return extract_zip_bytes(archive_bytes, dest_dir, cancel_check=cancel_check)
    except urllib.error.HTTPError as exc:
        if exc.code == 404:
            raise InputValidationError(
                f"Public GitHub repository '{owner}/{repo}' was not found or is private."
            ) from exc
        if exc.code == 403:
            raise InputValidationError(
                f"GitHub access denied or rate-limited while fetching '{owner}/{repo}'."
            ) from exc
        raise InputValidationError(
            f"Failed to fetch GitHub repository '{owner}/{repo}' (HTTP {exc.code}). {git_err}"
        ) from exc
    except urllib.error.URLError as exc:
        raise InputValidationError(
            f"Network error while fetching GitHub repository '{owner}/{repo}': {exc.reason}"
        ) from exc
