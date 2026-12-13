from __future__ import annotations

from app.models import Finding, Recommendation, Snippet
from app.pipeline.detector_types import RawMatch, extract_snippet
from app.pipeline.knowledge_base import classify_finding


def aggregate_findings(
    raw_matches: list[RawMatch],
    file_lines_map: dict[str, list[str]],
) -> list[Finding]:
    """
    Deduplicate raw detections by (file, line, algorithm), preferring regex+ast
    over regex-only matches, attach code context snippets, and normalize IDs.
    """
    dedup: dict[tuple[str, int, str], tuple[RawMatch, object]] = {}

    for match in raw_matches:
        classification = classify_finding(
            match.family,
            role_hint=match.role_hint,
            key_size=match.key_size,
            variant=match.variant,
            detected_by=match.detected_by,
        )
        dedup_key = (match.file, match.line, classification.algorithm)
        existing = dedup.get(dedup_key)
        if existing is None:
            dedup[dedup_key] = (match, classification)
        else:
            existing_match, _ = existing
            if existing_match.detected_by == "regex" and match.detected_by == "regex+ast":
                dedup[dedup_key] = (match, classification)

    severity_rank = {"critical": 4, "high": 3, "medium": 2, "low": 1}
    sorted_items = sorted(
        dedup.values(),
        key=lambda item: (
            -severity_rank[item[1].severity],
            item[0].file,
            item[0].line,
        ),
    )

    findings: list[Finding] = []
    for idx, (match, classification) in enumerate(sorted_items, start=1):
        lines = file_lines_map.get(match.file, [])
        start_line, snippet_lines = extract_snippet(lines, match.line)
        findings.append(
            Finding(
                id=f"find-{idx:02d}",
                file=match.file,
                line=match.line,
                language=match.language,
                algorithm=classification.algorithm,
                role=classification.role,
                severity=classification.severity,
                detectedBy=match.detected_by,
                snippet=Snippet(startLine=start_line, lines=snippet_lines),
                explanation=classification.explanation,
                recommendation=Recommendation(
                    target=classification.target,
                    note=classification.note,
                ),
            )
        )

    return findings
