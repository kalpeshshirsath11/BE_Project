from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile

from app.config import MAX_ZIP_BYTES
from app.models import Finding, GitHubScanRequest, ScanRecord
from app.pipeline.input_handler import InputValidationError, parse_github_repo
from app.pipeline.language_router import normalize_requested_languages


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def _new_scan_id() -> str:
    return f"scan-{uuid.uuid4().hex[:10]}"


def _normalize_language_labels(languages: list[str] | None) -> list[str]:
    normalized = normalize_requested_languages(languages)
    labels: list[str] = []
    if "python" in normalized:
        labels.append("Python")
    if "java" in normalized:
        labels.append("Java")
    return labels or ["Python", "Java"]


router = APIRouter(prefix="/api", tags=["scans"])


@router.get("/health")
def health_check() -> dict[str, object]:
    return {
        "status": "ok",
        "engines": ["python-ast", "java-tree-sitter", "regex-heuristic"],
    }


@router.get("/scans", response_model=list[ScanRecord])
def list_scans(request: Request) -> list[ScanRecord]:
    return request.app.state.storage.list_scans()


@router.post("/scans", response_model=ScanRecord, status_code=202)
def start_github_scan(payload: GitHubScanRequest, request: Request) -> ScanRecord:
    try:
        owner, repo_name, _branch = parse_github_repo(payload.repo)
    except InputValidationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    normalized_repo = f"{owner}/{repo_name}"
    langs = _normalize_language_labels(payload.languages)
    scan = ScanRecord(
        id=_new_scan_id(),
        repo=normalized_repo,
        source="github",
        startedAt=_utc_now_iso(),
        languages=langs,
        status="running",
        activeStage=0,
        stageTimes={},
        findings=[],
    )
    request.app.state.storage.create_scan(scan)
    request.app.state.runner.submit_github_scan(scan.id, payload.repo, langs)
    return scan


@router.post("/scans/upload", response_model=ScanRecord, status_code=202)
async def start_zip_scan(
    request: Request,
    file: UploadFile = File(...),
    languages: Optional[str] = Form(default=None),
) -> ScanRecord:
    filename = file.filename or "uploaded-source.zip"
    if not filename.lower().endswith(".zip"):
        raise HTTPException(status_code=400, detail="Only .zip source archives are supported.")

    parsed_langs: list[str] = ["Python", "Java"]
    if languages:
        try:
            raw_langs = json.loads(languages)
            if isinstance(raw_langs, list):
                parsed_langs = [str(item) for item in raw_langs]
        except json.JSONDecodeError:
            parsed_langs = [item.strip() for item in languages.split(",") if item.strip()]

    zip_bytes = await file.read(MAX_ZIP_BYTES + 1)
    if len(zip_bytes) > MAX_ZIP_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"Archive exceeds maximum allowed size of {MAX_ZIP_BYTES // (1024 * 1024)} MB.",
        )
    if not zip_bytes:
        raise HTTPException(status_code=400, detail="Uploaded ZIP archive is empty.")

    langs = _normalize_language_labels(parsed_langs)
    scan = ScanRecord(
        id=_new_scan_id(),
        repo=filename,
        source="zip",
        startedAt=_utc_now_iso(),
        languages=langs,
        status="running",
        activeStage=0,
        stageTimes={},
        findings=[],
    )
    request.app.state.storage.create_scan(scan)
    request.app.state.runner.submit_zip_scan(scan.id, zip_bytes, langs)
    return scan


@router.get("/scans/{scan_id}", response_model=ScanRecord)
def get_scan(scan_id: str, request: Request) -> ScanRecord:
    scan = request.app.state.storage.get_scan(scan_id)
    if not scan:
        raise HTTPException(status_code=404, detail=f"Scan '{scan_id}' not found")
    return scan


@router.get("/scans/{scan_id}/findings", response_model=list[Finding])
def get_scan_findings(scan_id: str, request: Request) -> list[Finding]:
    scan = request.app.state.storage.get_scan(scan_id)
    if not scan:
        raise HTTPException(status_code=404, detail=f"Scan '{scan_id}' not found")
    return scan.findings


@router.post("/scans/{scan_id}/cancel", response_model=ScanRecord)
def cancel_scan(scan_id: str, request: Request) -> ScanRecord:
    storage = request.app.state.storage
    scan = storage.get_scan(scan_id)
    if not scan:
        raise HTTPException(status_code=404, detail=f"Scan '{scan_id}' not found")

    if scan.status == "running":
        request.app.state.runner.cancel_scan(scan_id)
        updated = storage.update_scan(
            scan_id,
            status="failed",
            error="Scan cancelled by user before AST traversal finished.",
        )
        return updated or scan

    return scan
