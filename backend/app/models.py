from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field


class Snippet(BaseModel):
    startLine: int
    lines: list[str]


class Recommendation(BaseModel):
    target: str
    note: str


class Finding(BaseModel):
    id: str
    file: str
    line: int
    language: Literal["python", "java"]
    algorithm: str
    role: str
    severity: Literal["critical", "high", "medium", "low"]
    detectedBy: Literal["regex", "regex+ast"]
    snippet: Snippet
    explanation: str
    recommendation: Recommendation


class ScanRecord(BaseModel):
    id: str
    repo: str
    source: Literal["github", "zip"]
    startedAt: str
    durationMs: int = 0
    filesScanned: int = 0
    languages: list[str] = Field(default_factory=list)
    status: Literal["running", "done", "failed"] = "running"
    error: Optional[str] = None
    activeStage: int = 0
    stageTimes: dict[str, str] = Field(default_factory=dict)
    findings: list[Finding] = Field(default_factory=list)


class GitHubScanRequest(BaseModel):
    source: Literal["github"] = "github"
    repo: str
    languages: list[str] = Field(default_factory=lambda: ["Python", "Java"])
