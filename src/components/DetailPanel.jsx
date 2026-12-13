import React, { useEffect } from "react";
import { SeverityMarker } from "./SeverityMarker.jsx";
import { Badge } from "./Badge.jsx";
import { CodeBlock } from "./CodeBlock.jsx";
import { Icon } from "./Icon.jsx";

/**
 * Slide-in right detail panel (not a modal) displaying finding evidence,
 * highlighted code snippet, and NIST PQC migration advice.
 */
export function DetailPanel({ finding, onClose, isOpen }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !finding) return null;

  const isRegexOnly = finding.detectedBy === "regex";

  return (
    <aside
      aria-label="Finding Details Inspector"
      role="complementary"
      className="fixed inset-y-0 right-0 z-40 w-full md:w-[540px] lg:w-[600px] bg-paper-surface border-l border-rule-strong shadow-[-4px_0_16px_rgba(0,0,0,0.06)] flex flex-col overflow-hidden animate-in slide-in-from-right duration-150"
    >
      {/* Panel Top Bar */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-paper-sunken border-b border-rule-subtle flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-wider text-ink font-bold">
            FINDING INSPECTOR
          </span>
          <span className="font-mono text-[11px] text-ink-muted">
            #{finding.id}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-[2px] text-ink-muted hover:text-ink hover:bg-paper-canvas border border-transparent hover:border-rule-subtle transition-colors"
          aria-label="Close detail panel"
        >
          <Icon name="close" size={16} />
        </button>
      </div>

      {/* Manual Review Alert for Regex-Only Findings */}
      {isRegexOnly && (
        <div className="bg-sev-medbg/60 border-b border-sev-medium/40 px-5 py-2.5 flex items-start gap-2.5">
          <Icon name="warning" size={16} className="text-sev-medium mt-0.5 flex-shrink-0" />
          <div className="text-xs">
            <span className="font-mono font-bold text-sev-medium uppercase mr-1">
              Needs Manual Review:
            </span>
            <span className="text-ink">
              This match was detected by regex pattern heuristics without confirmation of an executable AST call node. Check surrounding context.
            </span>
          </div>
        </div>
      )}

      {/* Panel Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5 text-left">
        {/* Core Metadata Grid */}
        <div className="grid grid-cols-2 gap-3 bg-paper-canvas p-3 border border-rule-subtle rounded-[2px]">
          <div>
            <div className="text-[10px] font-mono uppercase text-ink-muted tracking-wider">
              Severity
            </div>
            <div className="mt-1">
              <SeverityMarker severity={finding.severity} />
            </div>
          </div>

          <div>
            <div className="text-[10px] font-mono uppercase text-ink-muted tracking-wider">
              Algorithm / Primitive
            </div>
            <div className="mt-1 font-mono text-sm font-bold text-ink">
              {finding.algorithm}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-mono uppercase text-ink-muted tracking-wider">
              Cryptographic Role
            </div>
            <div className="mt-1 text-xs text-ink capitalize font-medium">
              {finding.role}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-mono uppercase text-ink-muted tracking-wider">
              Detection Method
            </div>
            <div className="mt-1">
              <Badge variant={finding.detectedBy === "regex+ast" ? "teal" : "neutral"} size="sm">
                {finding.detectedBy === "regex+ast" ? "Regex + AST verified" : "Regex only (heuristic)"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Location Section */}
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.04em] text-ink font-semibold mb-1 flex items-center gap-1.5">
            <Icon name="file" size={13} className="text-teal" />
            <span>Source Location</span>
          </div>
          <div className="p-2.5 bg-paper-sunken border border-rule-subtle rounded-[2px] font-mono text-xs text-ink break-all">
            <span>{finding.file}</span>
            <span className="text-teal font-bold">:{finding.line}</span>
            <span className="ml-2 text-ink-muted text-[10px]">({finding.language.toUpperCase()})</span>
          </div>
        </div>

        {/* Code Snippet */}
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.04em] text-ink font-semibold mb-1.5 flex items-center justify-between">
            <span>Matched Context (Line {finding.line})</span>
            <span className="text-[10px] font-normal text-ink-muted">
              Highlighted row indicates match
            </span>
          </div>
          <CodeBlock
            snippet={finding.snippet}
            highlightLine={finding.line}
            severity={finding.severity}
            filePath={finding.file}
            language={finding.language}
          />
        </div>

        {/* Technical Risk Rationale */}
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.04em] text-ink font-semibold mb-1">
            Why Flagged (Quantum Cryptanalysis Context)
          </div>
          <div className="p-3 bg-paper-canvas border border-rule-subtle rounded-[2px] text-xs text-ink leading-relaxed">
            {finding.explanation}
          </div>
        </div>

        {/* NIST Post-Quantum Recommendation */}
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.04em] text-ink font-semibold mb-1">
            NIST Post-Quantum Replacement Guidance
          </div>
          <div className="p-3.5 bg-paper-sunken border-l-4 border-l-teal border border-rule-subtle rounded-[2px] space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase text-ink-muted">Suggested Target:</span>
              <Badge variant="teal" size="md">
                {finding.recommendation?.target || "PQC Evaluation"}
              </Badge>
            </div>
            <p className="text-xs text-ink leading-relaxed">
              {finding.recommendation?.note}
            </p>
          </div>
        </div>

        {/* Verification Checklist */}
        <div className="pt-2 border-t border-rule-subtle">
          <div className="text-[11px] font-mono uppercase tracking-[0.04em] text-ink font-semibold mb-2">
            Developer Verification Checklist
          </div>
          <ul className="space-y-1.5 text-xs text-ink-muted font-sans">
            <li className="flex items-start gap-2">
              <span className="font-mono text-teal">01</span>
              <span>Confirm whether cryptographic provider or library supports FIPS 203/204/205.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-mono text-teal">02</span>
              <span>Assess whether counterpart client/server supports hybrid dual-negotiation.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-mono text-teal">03</span>
              <span>Ensure key encapsulation is not confused with digital signature operations.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 bg-paper-sunken border-t border-rule-subtle flex items-center justify-between flex-shrink-0 text-xs">
        <span className="text-ink-muted text-[11px]">
          Static pattern finding • Manual verification required
        </span>
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-1.5 font-mono text-xs uppercase bg-paper-surface hover:bg-paper-canvas border border-rule-subtle rounded-[2px] text-ink transition-colors"
        >
          Close Inspector
        </button>
      </div>
    </aside>
  );
}
