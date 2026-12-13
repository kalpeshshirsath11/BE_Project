from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Iterable, Literal

from app.config import IGNORED_DIRS

EXT_TO_LANGUAGE: dict[str, Literal["python", "java"]] = {
    ".py": "python",
    ".java": "java",
}


@dataclass(frozen=True)
class SourceFile:
    abs_path: Path
    rel_path: str
    language: Literal["python", "java"]


def normalize_requested_languages(languages: Iterable[str] | None) -> set[Literal["python", "java"]]:
    if not languages:
        return {"python", "java"}
    normalized: set[Literal["python", "java"]] = set()
    for lang in languages:
        val = lang.strip().lower()
        if val in ("python", "py"):
            normalized.add("python")
        elif val in ("java",):
            normalized.add("java")
    return normalized or {"python", "java"}


def discover_source_files(
    workspace_root: Path,
    requested_languages: Iterable[str] | None = None,
) -> tuple[list[SourceFile], list[str]]:
    """
    Walk workspace_root, filter out vendor/build directories, and collect
    supported .py and .java source files matching requested_languages.
    """
    allowed_langs = normalize_requested_languages(requested_languages)
    discovered: list[SourceFile] = []
    seen_langs: set[str] = set()

    # If ZIP extracted into a single top-level wrapper folder (common for GitHub zipballs),
    # keep relative paths clean from the repository root when applicable.
    scan_root = workspace_root
    top_entries = [p for p in workspace_root.iterdir() if p.name != "__MACOSX"]
    if len(top_entries) == 1 and top_entries[0].is_dir():
        scan_root = top_entries[0]

    for root, dirs, files in os_walk_sorted(scan_root):
        dirs[:] = [d for d in sorted(dirs) if d not in IGNORED_DIRS and not d.startswith(".")]
        for filename in sorted(files):
            ext = Path(filename).suffix.lower()
            lang = EXT_TO_LANGUAGE.get(ext)
            if not lang or lang not in allowed_langs:
                continue
            abs_path = Path(root) / filename
            rel_path = abs_path.relative_to(scan_root).as_posix()
            discovered.append(SourceFile(abs_path=abs_path, rel_path=rel_path, language=lang))
            seen_langs.add("Python" if lang == "python" else "Java")

    ordered_langs = [name for name in ("Python", "Java") if name in seen_langs]
    return discovered, ordered_langs


def os_walk_sorted(root: Path):
    import os

    for dirpath, dirnames, filenames in os.walk(root):
        yield dirpath, dirnames, filenames
