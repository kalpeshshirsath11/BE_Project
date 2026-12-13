from __future__ import annotations

import json
import sqlite3
import threading
from pathlib import Path
from typing import Optional

from app.config import DB_PATH
from app.models import Finding, ScanRecord


class ScanStorage:
    """Thread-safe SQLite store for scan records and findings."""

    def __init__(self, db_path: Path = DB_PATH) -> None:
        self.db_path = Path(db_path)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(self.db_path), check_same_thread=False)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self) -> None:
        with self._lock:
            with self._connect() as conn:
                conn.execute("PRAGMA journal_mode=WAL;")
                conn.execute(
                    """
                    CREATE TABLE IF NOT EXISTS scans (
                        seq INTEGER PRIMARY KEY AUTOINCREMENT,
                        id TEXT UNIQUE NOT NULL,
                        repo TEXT NOT NULL,
                        source TEXT NOT NULL,
                        started_at TEXT NOT NULL,
                        duration_ms INTEGER NOT NULL DEFAULT 0,
                        files_scanned INTEGER NOT NULL DEFAULT 0,
                        languages_json TEXT NOT NULL DEFAULT '[]',
                        status TEXT NOT NULL DEFAULT 'running',
                        error TEXT,
                        active_stage INTEGER NOT NULL DEFAULT 0,
                        stage_times_json TEXT NOT NULL DEFAULT '{}',
                        findings_json TEXT NOT NULL DEFAULT '[]'
                    );
                    """
                )
                conn.commit()

    def _row_to_scan(self, row: sqlite3.Row) -> ScanRecord:
        return ScanRecord(
            id=row["id"],
            repo=row["repo"],
            source=row["source"],
            startedAt=row["started_at"],
            durationMs=row["duration_ms"],
            filesScanned=row["files_scanned"],
            languages=json.loads(row["languages_json"] or "[]"),
            status=row["status"],
            error=row["error"],
            activeStage=row["active_stage"],
            stageTimes=json.loads(row["stage_times_json"] or "{}"),
            findings=[Finding(**item) for item in json.loads(row["findings_json"] or "[]")],
        )

    def create_scan(self, scan: ScanRecord) -> ScanRecord:
        with self._lock:
            with self._connect() as conn:
                conn.execute(
                    """
                    INSERT INTO scans (
                        id, repo, source, started_at, duration_ms, files_scanned,
                        languages_json, status, error, active_stage, stage_times_json, findings_json
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        scan.id,
                        scan.repo,
                        scan.source,
                        scan.startedAt,
                        scan.durationMs,
                        scan.filesScanned,
                        json.dumps(scan.languages),
                        scan.status,
                        scan.error,
                        scan.activeStage,
                        json.dumps(scan.stageTimes),
                        json.dumps([f.model_dump() for f in scan.findings]),
                    ),
                )
                conn.commit()
        return scan

    def list_scans(self, limit: int = 100) -> list[ScanRecord]:
        with self._lock:
            with self._connect() as conn:
                rows = conn.execute(
                    "SELECT * FROM scans ORDER BY seq DESC LIMIT ?",
                    (limit,),
                ).fetchall()
        return [self._row_to_scan(row) for row in rows]

    def get_scan(self, scan_id: str) -> Optional[ScanRecord]:
        with self._lock:
            with self._connect() as conn:
                row = conn.execute(
                    "SELECT * FROM scans WHERE id = ?",
                    (scan_id,),
                ).fetchone()
        return self._row_to_scan(row) if row else None

    def update_scan(
        self,
        scan_id: str,
        *,
        status: Optional[str] = None,
        error: Optional[str] = None,
        durationMs: Optional[int] = None,
        filesScanned: Optional[int] = None,
        languages: Optional[list[str]] = None,
        activeStage: Optional[int] = None,
        stageTimes: Optional[dict[str, str]] = None,
        findings: Optional[list[Finding]] = None,
    ) -> Optional[ScanRecord]:
        with self._lock:
            with self._connect() as conn:
                row = conn.execute("SELECT * FROM scans WHERE id = ?", (scan_id,)).fetchone()
                if not row:
                    return None

                current = self._row_to_scan(row)
                next_status = status if status is not None else current.status
                next_error = error if error is not None else current.error
                next_duration = durationMs if durationMs is not None else current.durationMs
                next_files = filesScanned if filesScanned is not None else current.filesScanned
                next_langs = languages if languages is not None else current.languages
                next_stage = activeStage if activeStage is not None else current.activeStage
                next_stage_times = stageTimes if stageTimes is not None else current.stageTimes
                next_findings = findings if findings is not None else current.findings

                conn.execute(
                    """
                    UPDATE scans
                    SET status = ?,
                        error = ?,
                        duration_ms = ?,
                        files_scanned = ?,
                        languages_json = ?,
                        active_stage = ?,
                        stage_times_json = ?,
                        findings_json = ?
                    WHERE id = ?
                    """,
                    (
                        next_status,
                        next_error,
                        next_duration,
                        next_files,
                        json.dumps(next_langs),
                        next_stage,
                        json.dumps(next_stage_times),
                        json.dumps([f.model_dump() for f in next_findings]),
                        scan_id,
                    ),
                )
                conn.commit()
        return self.get_scan(scan_id)

    def delete_scan(self, scan_id: str) -> bool:
        with self._lock:
            with self._connect() as conn:
                cursor = conn.execute("DELETE FROM scans WHERE id = ?", (scan_id,))
                conn.commit()
                return cursor.rowcount > 0
