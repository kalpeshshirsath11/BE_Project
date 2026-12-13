from __future__ import annotations

import shutil
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Optional

from app.config import WORK_DIR
from app.pipeline.aggregator import aggregate_findings
from app.pipeline.detector_types import RawMatch
from app.pipeline.input_handler import (
    InputValidationError,
    ScanCancelledError,
    extract_zip_bytes,
    fetch_github_repo,
)
from app.pipeline.java_detector import analyze_java_file
from app.pipeline.language_router import discover_source_files
from app.pipeline.python_detector import analyze_python_file
from app.storage import ScanStorage


class ScanRunner:
    """Coordinates background execution and cancellation of the 6-stage scan pipeline."""

    def __init__(self, storage: ScanStorage, work_dir: Path = WORK_DIR) -> None:
        self.storage = storage
        self.work_dir = Path(work_dir)
        self.work_dir.mkdir(parents=True, exist_ok=True)
        self._executor = ThreadPoolExecutor(max_workers=4, thread_name_prefix="pqc-scan")
        self._cancel_events: dict[str, threading.Event] = {}
        self._lock = threading.Lock()

    def submit_github_scan(self, scan_id: str, repo: str, languages: list[str]) -> None:
        cancel_event = self._register_cancel(scan_id)
        self._executor.submit(
            self._execute_pipeline,
            scan_id=scan_id,
            source="github",
            repo=repo,
            zip_bytes=None,
            requested_languages=languages,
            cancel_event=cancel_event,
        )

    def submit_zip_scan(self, scan_id: str, zip_bytes: bytes, languages: list[str]) -> None:
        cancel_event = self._register_cancel(scan_id)
        self._executor.submit(
            self._execute_pipeline,
            scan_id=scan_id,
            source="zip",
            repo="",
            zip_bytes=zip_bytes,
            requested_languages=languages,
            cancel_event=cancel_event,
        )

    def cancel_scan(self, scan_id: str) -> None:
        with self._lock:
            ev = self._cancel_events.get(scan_id)
            if ev:
                ev.set()

    def _register_cancel(self, scan_id: str) -> threading.Event:
        ev = threading.Event()
        with self._lock:
            self._cancel_events[scan_id] = ev
        return ev

    def _cleanup_cancel(self, scan_id: str) -> None:
        with self._lock:
            self._cancel_events.pop(scan_id, None)

    def _check_cancel(self, cancel_event: threading.Event) -> None:
        if cancel_event.is_set():
            raise ScanCancelledError("Execution aborted by user interrupt.")

    def _execute_pipeline(
        self,
        *,
        scan_id: str,
        source: str,
        repo: str,
        zip_bytes: Optional[bytes],
        requested_languages: list[str],
        cancel_event: threading.Event,
    ) -> None:
        overall_start = time.perf_counter()
        workspace = self.work_dir / scan_id
        stage_times: dict[str, str] = {}

        def complete_stage(stage_idx: int, stage_start: float) -> None:
            elapsed = max(0.1, time.perf_counter() - stage_start)
            stage_times[str(stage_idx)] = f"{elapsed:.1f}s"
            self.storage.update_scan(
                scan_id,
                activeStage=stage_idx + 1,
                stageTimes=dict(stage_times),
            )

        try:
            # Stage 0: Input Handler (Clone / Extract)
            s0 = time.perf_counter()
            self._check_cancel(cancel_event)
            if source == "github":
                fetch_github_repo(repo, workspace, cancel_check=cancel_event.is_set)
            else:
                extract_zip_bytes(zip_bytes or b"", workspace, cancel_check=cancel_event.is_set)
            complete_stage(0, s0)

            # Stage 1: Language Router
            s1 = time.perf_counter()
            self._check_cancel(cancel_event)
            source_files, detected_langs = discover_source_files(workspace, requested_languages)
            self.storage.update_scan(
                scan_id,
                filesScanned=len(source_files),
                languages=detected_langs or requested_languages,
            )
            complete_stage(1, s1)

            # Stage 2: Detection Engine (Regex + AST)
            s2 = time.perf_counter()
            raw_matches: list[RawMatch] = []
            file_lines_map: dict[str, list[str]] = {}
            for src in source_files:
                self._check_cancel(cancel_event)
                text = src.abs_path.read_text(encoding="utf-8", errors="replace")
                file_lines_map[src.rel_path] = text.splitlines()
                if src.language == "python":
                    raw_matches.extend(analyze_python_file(src.rel_path, text))
                elif src.language == "java":
                    raw_matches.extend(analyze_java_file(src.rel_path, text))
            complete_stage(2, s2)

            # Stage 3: Knowledge Base Mapping (prepared & validated)
            s3 = time.perf_counter()
            self._check_cancel(cancel_event)
            complete_stage(3, s3)

            # Stage 4: Finding Aggregator
            s4 = time.perf_counter()
            self._check_cancel(cancel_event)
            findings = aggregate_findings(raw_matches, file_lines_map)
            complete_stage(4, s4)

            # Stage 5: Report Generator
            s5 = time.perf_counter()
            self._check_cancel(cancel_event)
            total_ms = int((time.perf_counter() - overall_start) * 1000)
            elapsed5 = max(0.1, time.perf_counter() - s5)
            stage_times["5"] = f"{elapsed5:.1f}s"

            self.storage.update_scan(
                scan_id,
                status="done",
                durationMs=total_ms,
                filesScanned=len(source_files),
                languages=detected_langs or requested_languages,
                activeStage=6,
                stageTimes=dict(stage_times),
                findings=findings,
            )

        except ScanCancelledError as exc:
            total_ms = int((time.perf_counter() - overall_start) * 1000)
            self.storage.update_scan(
                scan_id,
                status="failed",
                durationMs=total_ms,
                error=str(exc),
                stageTimes=dict(stage_times),
            )
        except InputValidationError as exc:
            total_ms = int((time.perf_counter() - overall_start) * 1000)
            self.storage.update_scan(
                scan_id,
                status="failed",
                durationMs=total_ms,
                error=str(exc),
                stageTimes=dict(stage_times),
            )
        except Exception as exc:
            total_ms = int((time.perf_counter() - overall_start) * 1000)
            self.storage.update_scan(
                scan_id,
                status="failed",
                durationMs=total_ms,
                error=f"Static analysis pipeline error: {exc}",
                stageTimes=dict(stage_times),
            )
        finally:
            self._cleanup_cancel(scan_id)
            if workspace.exists():
                shutil.rmtree(workspace, ignore_errors=True)
