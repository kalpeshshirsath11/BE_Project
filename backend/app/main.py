from __future__ import annotations

from pathlib import Path
from typing import Optional

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import CORS_ORIGINS, DB_PATH, WORK_DIR
from app.pipeline.runner import ScanRunner
from app.routers.scans import router as scans_router
from app.storage import ScanStorage


def create_app(
    *,
    db_path: Optional[Path] = None,
    work_dir: Optional[Path] = None,
) -> FastAPI:
    app = FastAPI(
        title="PICT Quantum-Readiness Code Scanner API",
        description="Static source-level cryptographic asset discovery and NIST PQC alignment engine.",
        version="1.0.0",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    storage = ScanStorage(db_path=db_path or DB_PATH)
    runner = ScanRunner(storage=storage, work_dir=work_dir or WORK_DIR)
    app.state.storage = storage
    app.state.runner = runner

    app.include_router(scans_router)
    return app


app = create_app()
