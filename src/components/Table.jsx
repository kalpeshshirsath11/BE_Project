import React, { useState } from "react";
import { SeverityMarker } from "./SeverityMarker.jsx";
import { Badge } from "./Badge.jsx";
import { Icon } from "./Icon.jsx";

/**
 * Dense technical findings table with 15-row pagination, column sorting,
 * sticky header, and 3px accent left border on selected rows.
 */
export function Table({
  findings = [],
  selectedFinding = null,
  onSelectFinding,
  sortKey = "severity",
  sortDir = "desc",
  onSort,
  pageSize = 15,
  className = "",
}) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(findings.length / pageSize));
  const validPage = Math.min(currentPage, totalPages);
  const startIndex = (validPage - 1) * pageSize;
  const pageFindings = findings.slice(startIndex, startIndex + pageSize);

  const handleSortClick = (key) => {
    if (onSort) {
      if (sortKey === key) {
        onSort(key, sortDir === "asc" ? "desc" : "asc");
      } else {
        onSort(key, "asc");
      }
    }
  };

  const renderSortIndicator = (key) => {
    if (sortKey !== key) {
      return <Icon name="sort" size={12} className="opacity-30 ml-1 inline" />;
    }
    return (
      <span className="ml-1 text-teal font-mono font-bold">
        {sortDir === "asc" ? "▲" : "▼"}
      </span>
    );
  };

  return (
    <div className={`w-full flex flex-col ${className}`}>
      {/* Scrollable Container */}
      <div className="w-full overflow-x-auto border border-rule-subtle bg-paper-surface rounded-[2px]">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="bg-paper-sunken border-b border-rule-strong text-ink font-mono text-[11px] uppercase tracking-[0.04em] select-none sticky top-0 z-10">
              <th
                scope="col"
                className="py-2.5 px-3 font-semibold cursor-pointer hover:bg-paper-canvas transition-colors w-[130px]"
                onClick={() => handleSortClick("severity")}
              >
                Severity {renderSortIndicator("severity")}
              </th>
              <th
                scope="col"
                className="py-2.5 px-3 font-semibold cursor-pointer hover:bg-paper-canvas transition-colors w-[140px]"
                onClick={() => handleSortClick("algorithm")}
              >
                Algorithm {renderSortIndicator("algorithm")}
              </th>
              <th
                scope="col"
                className="py-2.5 px-3 font-semibold cursor-pointer hover:bg-paper-canvas transition-colors w-[160px]"
                onClick={() => handleSortClick("role")}
              >
                Role {renderSortIndicator("role")}
              </th>
              <th
                scope="col"
                className="py-2.5 px-3 font-semibold cursor-pointer hover:bg-paper-canvas transition-colors"
                onClick={() => handleSortClick("file")}
              >
                File & Line {renderSortIndicator("file")}
              </th>
              <th
                scope="col"
                className="py-2.5 px-3 font-semibold cursor-pointer hover:bg-paper-canvas transition-colors w-[150px]"
                onClick={() => handleSortClick("detectedBy")}
              >
                Detected By {renderSortIndicator("detectedBy")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule-subtle text-xs">
            {pageFindings.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-ink-muted font-mono">
                  No findings match current filter criteria.
                </td>
              </tr>
            ) : (
              pageFindings.map((finding) => {
                const isSelected = selectedFinding?.id === finding.id;

                return (
                  <tr
                    key={finding.id}
                    onClick={() => onSelectFinding && onSelectFinding(finding)}
                    tabIndex={0}
                    role="button"
                    aria-label={`View finding ${finding.id} in ${finding.file}`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectFinding && onSelectFinding(finding);
                      }
                    }}
                    className={`cursor-pointer transition-colors duration-120 outline-none focus-visible:bg-paper-sunken ${
                      isSelected
                        ? "bg-teal-tint/40"
                        : "hover:bg-paper-sunken/60"
                    }`}
                    style={
                      isSelected
                        ? {
                            borderLeft: "3px solid #0E5A52",
                          }
                        : {
                            borderLeft: "3px solid transparent",
                          }
                    }
                  >
                    <td className="py-2.5 px-3 align-middle whitespace-nowrap">
                      <SeverityMarker severity={finding.severity} />
                    </td>

                    <td className="py-2.5 px-3 align-middle font-mono font-semibold text-ink whitespace-nowrap">
                      {finding.algorithm}
                    </td>

                    <td className="py-2.5 px-3 align-middle text-ink-muted whitespace-nowrap capitalize">
                      {finding.role}
                    </td>

                    <td className="py-2.5 px-3 align-middle font-mono text-[11px] text-ink max-w-[280px] truncate">
                      <span className="text-ink font-medium">{finding.file}</span>
                      <span className="text-teal font-semibold">:{finding.line}</span>
                    </td>

                    <td className="py-2.5 px-3 align-middle whitespace-nowrap">
                      {finding.detectedBy === "regex+ast" ? (
                        <Badge variant="teal" size="sm">
                          Regex + AST
                        </Badge>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <Badge variant="neutral" size="sm">
                            Regex Only
                          </Badge>
                          <span
                            title="Pattern match without confirmed AST call node. Needs manual review."
                            className="text-sev-critical text-xs"
                          >
                            *
                          </span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2 py-3 border-t border-rule-subtle text-xs font-mono text-ink-muted">
          <div>
            Showing {pageFindings.length > 0 ? startIndex + 1 : 0}–
            {Math.min(startIndex + pageSize, findings.length)} of {findings.length} findings
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={validPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded-[2px] border border-rule-subtle bg-paper-surface hover:bg-paper-sunken disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              aria-label="Previous page"
            >
              Prev
            </button>
            <span className="px-2 font-semibold text-ink">
              {validPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={validPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded-[2px] border border-rule-subtle bg-paper-surface hover:bg-paper-sunken disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              aria-label="Next page"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
