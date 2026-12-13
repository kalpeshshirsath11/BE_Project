import React from "react";

const SEVERITY_CONFIG = {
  critical: {
    label: "CRITICAL",
    glyph: "●",
    className: "bg-sev-critbg text-sev-critical border-sev-critical/30",
  },
  high: {
    label: "HIGH",
    glyph: "◆",
    className: "bg-sev-highbg text-sev-high border-sev-high/30",
  },
  medium: {
    label: "MEDIUM",
    glyph: "▲",
    className: "bg-sev-medbg text-sev-medium border-sev-medium/30",
  },
  low: {
    label: "LOW",
    glyph: "■",
    className: "bg-sev-lowbg text-sev-low border-sev-low/30",
  },
};

/**
 * Technical severity marker ensuring severity is never conveyed by color alone.
 */
export function SeverityMarker({ severity = "low", showLabel = true, className = "" }) {
  const normalized = (severity || "").toLowerCase();
  const config = SEVERITY_CONFIG[normalized] || SEVERITY_CONFIG.low;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] rounded-[2px] border ${config.className} ${className}`}
      title={`Severity: ${config.label}`}
    >
      <span aria-hidden="true" className="text-[10px] leading-none select-none">
        {config.glyph}
      </span>
      {showLabel && <span>{config.label}</span>}
    </span>
  );
}
