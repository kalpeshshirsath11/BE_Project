from pathlib import Path
import os

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DB_PATH = Path(os.getenv("PQC_DB_PATH", str(DATA_DIR / "scans.db")))
WORK_DIR = Path(os.getenv("PQC_WORK_DIR", str(DATA_DIR / "workspaces")))

MAX_ZIP_BYTES = 50 * 1024 * 1024  # 50 MB upload cap (matches Home.jsx UI limit)
MAX_EXTRACTED_BYTES = 250 * 1024 * 1024  # 250 MB zip-bomb guard
MAX_EXTRACTED_FILES = 10_000
GIT_CLONE_TIMEOUT_SECONDS = 90
GITHUB_API_TIMEOUT_SECONDS = 45

IGNORED_DIRS = {
    ".git",
    ".hg",
    ".svn",
    "node_modules",
    "venv",
    ".venv",
    "env",
    "__pycache__",
    ".pytest_cache",
    ".mypy_cache",
    "target",
    "build",
    "dist",
    ".gradle",
    ".mvn",
    "vendor",
    "out",
    "bin",
}

CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "PQC_CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173",
    ).split(",")
    if origin.strip()
]
