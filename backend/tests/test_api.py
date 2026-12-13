from __future__ import annotations

import io
import time
import zipfile
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app


def _wait_for_scan_done(client: TestClient, scan_id: str, timeout_s: float = 5.0) -> dict:
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        res = client.get(f"/api/scans/{scan_id}")
        assert res.status_code == 200
        body = res.json()
        if body["status"] in ("done", "failed"):
            return body
        time.sleep(0.05)
    raise AssertionError(f"Scan {scan_id} did not finish within {timeout_s}s")


def test_zip_upload_full_pipeline_and_report_shape(tmp_path: Path) -> None:
    app = create_app(db_path=tmp_path / "scans.db", work_dir=tmp_path / "work")
    client = TestClient(app)

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        zf.writestr(
            "repo-main/services/signer.py",
            (
                "from cryptography.hazmat.primitives.asymmetric import rsa\n"
                "def gen():\n"
                "    return rsa.generate_private_key(public_exponent=65537, key_size=1024)\n"
            ),
        )
        zf.writestr(
            "repo-main/src/Token.java",
            (
                "import java.security.KeyPairGenerator;\n"
                "class Token {\n"
                "  void init() throws Exception {\n"
                "    KeyPairGenerator kpg = KeyPairGenerator.getInstance(\"RSA\");\n"
                "    kpg.initialize(2048);\n"
                "  }\n"
                "}\n"
            ),
        )

    res = client.post(
        "/api/scans/upload",
        files={"file": ("sample.zip", buf.getvalue(), "application/zip")},
        data={"languages": '["Python", "Java"]'},
    )
    assert res.status_code == 202
    created = res.json()
    assert created["source"] == "zip"
    assert created["repo"] == "sample.zip"

    completed = _wait_for_scan_done(client, created["id"])
    assert completed["status"] == "done"
    assert completed["filesScanned"] == 2
    assert completed["activeStage"] == 6
    assert len(completed["findings"]) == 2

    findings_res = client.get(f"/api/scans/{created['id']}/findings")
    assert findings_res.status_code == 200
    assert len(findings_res.json()) == 2

    list_res = client.get("/api/scans")
    assert list_res.status_code == 200
    assert any(s["id"] == created["id"] for s in list_res.json())


def test_corrupt_zip_marks_scan_failed(tmp_path: Path) -> None:
    app = create_app(db_path=tmp_path / "scans.db", work_dir=tmp_path / "work")
    client = TestClient(app)

    res = client.post(
        "/api/scans/upload",
        files={"file": ("broken.zip", b"corrupted-bytes", "application/zip")},
        data={"languages": '["Python"]'},
    )
    assert res.status_code == 202
    scan_id = res.json()["id"]

    completed = _wait_for_scan_done(client, scan_id)
    assert completed["status"] == "failed"
    assert "malformed ZIP" in (completed["error"] or "")


def test_invalid_github_url_rejected(tmp_path: Path) -> None:
    app = create_app(db_path=tmp_path / "scans.db", work_dir=tmp_path / "work")
    client = TestClient(app)

    res = client.post(
        "/api/scans",
        json={"source": "github", "repo": "evil.com/owner/repo", "languages": ["Python"]},
    )
    assert res.status_code == 400


def test_language_filter_and_cancel_endpoint(tmp_path: Path) -> None:
    app = create_app(db_path=tmp_path / "scans.db", work_dir=tmp_path / "work")
    client = TestClient(app)

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        zf.writestr("a.py", "import hashlib\nhashlib.sha1(b'x')\n")
        zf.writestr(
            "B.java",
            "import java.security.MessageDigest;\nclass B { void f() throws Exception { MessageDigest.getInstance(\"MD5\"); } }\n",
        )

    res = client.post(
        "/api/scans/upload",
        files={"file": ("filtered.zip", buf.getvalue(), "application/zip")},
        data={"languages": '["Python"]'},
    )
    assert res.status_code == 202
    scan_id = res.json()["id"]

    completed = _wait_for_scan_done(client, scan_id)
    assert completed["status"] == "done"
    assert completed["filesScanned"] == 1
    assert completed["languages"] == ["Python"]
    assert len(completed["findings"]) == 1
    assert completed["findings"][0]["language"] == "python"

    cancel_res = client.post(f"/api/scans/{scan_id}/cancel")
    assert cancel_res.status_code == 200

