from __future__ import annotations

import io
import zipfile
from pathlib import Path

import pytest

from app.pipeline.input_handler import (
    InputValidationError,
    extract_zip_bytes,
    parse_github_repo,
)


def test_parse_github_repo_variants() -> None:
    assert parse_github_repo("github.com/pict-pqc/payments-crypto-gateway") == (
        "pict-pqc",
        "payments-crypto-gateway",
        None,
    )
    assert parse_github_repo("https://github.com/org/repo.git") == ("org", "repo", None)
    assert parse_github_repo("https://github.com/org/repo/tree/main") == ("org", "repo", "main")

    with pytest.raises(InputValidationError):
        parse_github_repo("https://gitlab.com/org/repo")


def test_extract_zip_rejects_corrupt_and_traversal(tmp_path: Path) -> None:
    with pytest.raises(InputValidationError):
        extract_zip_bytes(b"not-a-zip", tmp_path / "corrupt")

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        zf.writestr("../escape.py", "import hashlib\n")

    with pytest.raises(InputValidationError):
        extract_zip_bytes(buf.getvalue(), tmp_path / "traversal")


def test_extract_valid_zip(tmp_path: Path) -> None:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        zf.writestr("app/main.py", "import hashlib\nhashlib.md5(b'a')\n")

    dest = extract_zip_bytes(buf.getvalue(), tmp_path / "ok")
    assert (dest / "app" / "main.py").exists()
