from __future__ import annotations

from dataclasses import dataclass
from typing import Literal, Optional


@dataclass(frozen=True)
class RawMatch:
    file: str
    line: int
    language: Literal["python", "java"]
    family: str
    detected_by: Literal["regex", "regex+ast"]
    role_hint: Optional[str] = None
    key_size: Optional[int] = None
    variant: Optional[str] = None


def extract_snippet(lines: list[str], line_num: int, context: int = 3) -> tuple[int, list[str]]:
    """Return 1-based startLine and context lines around line_num."""
    if not lines:
        return 1, []
    idx = max(0, min(len(lines) - 1, line_num - 1))
    start_idx = max(0, idx - context)
    end_idx = min(len(lines), idx + context + 1)
    return start_idx + 1, lines[start_idx:end_idx]
