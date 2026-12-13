import React from "react";
import { Icon } from "./Icon.jsx";

export const PIPELINE_STAGES = [
  {
    step: "01",
    name: "Input Handler",
    desc: "Validates archive structure or clones target GitHub repository branch.",
    stageDuration: 1200,
  },
  {
    step: "02",
    name: "Language Router",
    desc: "Discovers supported source files (.py, .java); filters test harnesses and vendor directories.",
    stageDuration: 1500,
  },
  {
    step: "03",
    name: "Detection Engine",
    desc: "Executes regex token rules and constructs AST syntax trees to locate call invocations.",
    stageDuration: 2400,
  },
  {
    step: "04",
    name: "Knowledge Base",
    desc: "Correlates detected AST call nodes with NIST FIPS 203/204/205 PQC algorithm mappings.",
    stageDuration: 1400,
  },
  {
    step: "05",
    name: "Finding Aggregator",
    desc: "Deduplicates invocation sites, resolves file lines, and normalizes severity scores.",
    stageDuration: 1100,
  },
  {
    step: "06",
    name: "Report Generator",
    desc: "Computes quantum risk exposure index and compiles structured cryptographic inventory.",
    stageDuration: 800,
  },
];

/**
 * Vertical pipeline showing the 6 stages with states: pending | running | done.
 */
export function PipelineSteps({
  activeStageIndex = 0,
  stageTimes = {},
  isFailed = false,
  failedReason = "",
  className = "",
}) {
  return (
    <div className={`space-y-3 ${className}`}>
      {PIPELINE_STAGES.map((stage, idx) => {
        let status = "pending";
        if (idx < activeStageIndex) status = "done";
        else if (idx === activeStageIndex) {
          status = isFailed ? "failed" : "running";
        }

        const isLast = idx === PIPELINE_STAGES.length - 1;
        const timeElapsed = stageTimes[idx] || (status === "done" ? `${(stage.stageDuration / 1000).toFixed(1)}s` : null);

        return (
          <div key={stage.step} className="relative flex items-start gap-3">
            {/* Step Indicator Glyph */}
            <div className="flex flex-col items-center flex-shrink-0">
              <div
                className={`w-7 h-7 rounded-[2px] flex items-center justify-center font-mono text-xs font-semibold border transition-colors duration-120 ${
                  status === "done"
                    ? "bg-teal text-paper-surface border-teal"
                    : status === "running"
                    ? "bg-paper-surface text-teal border-teal ring-2 ring-teal/20"
                    : status === "failed"
                    ? "bg-sev-critbg text-sev-critical border-sev-critical"
                    : "bg-paper-sunken text-ink-muted border-rule-subtle"
                }`}
              >
                {status === "done" ? (
                  <Icon name="check" size={14} />
                ) : status === "failed" ? (
                  <Icon name="warning" size={14} />
                ) : (
                  <span>{stage.step}</span>
                )}
              </div>

              {/* Vertical connecting line */}
              {!isLast && (
                <div
                  className={`w-[1px] h-9 my-1 ${
                    idx < activeStageIndex ? "bg-teal" : "bg-rule-subtle"
                  }`}
                />
              )}
            </div>

            {/* Stage Content */}
            <div className="flex-1 pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h4
                    className={`font-mono text-xs uppercase tracking-[0.04em] font-semibold ${
                      status === "running"
                        ? "text-teal"
                        : status === "failed"
                        ? "text-sev-critical"
                        : status === "done"
                        ? "text-ink"
                        : "text-ink-muted"
                    }`}
                  >
                    {stage.name}
                  </h4>
                  {status === "running" && (
                    <span className="inline-flex items-center px-1.5 py-0.2 bg-teal-tint text-teal font-mono text-[10px] uppercase font-bold rounded-[2px]">
                      RUNNING
                    </span>
                  )}
                  {status === "done" && (
                    <span className="font-mono text-[10px] text-ink-muted">DONE</span>
                  )}
                  {status === "failed" && (
                    <span className="font-mono text-[10px] text-sev-critical font-bold">
                      FAILED
                    </span>
                  )}
                </div>

                {timeElapsed && (
                  <span className="font-mono text-[11px] text-ink-muted">
                    {timeElapsed}
                  </span>
                )}
              </div>

              <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
                {status === "failed" && failedReason ? failedReason : stage.desc}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
