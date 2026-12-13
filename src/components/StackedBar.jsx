import React from "react";

/**
 * Pure CSS/SVG horizontal stacked severity distribution bar.
 */
export function StackedBar({
  summary = { critical: 0, high: 0, medium: 0, low: 0, total: 0 },
  height = 14,
  showLegend = true,
  className = "",
}) {
  const { critical = 0, high = 0, medium = 0, low = 0, total = 0 } = summary;

  const segments = [
    { key: "critical", count: critical, label: "Critical", glyph: "●", color: "#A12A2A" },
    { key: "high", count: high, label: "High", glyph: "◆", color: "#C4621A" },
    { key: "medium", count: medium, label: "Medium", glyph: "▲", color: "#A88A12" },
    { key: "low", count: low, label: "Low", glyph: "■", color: "#3F7D4E" },
  ];

  return (
    <div className={`w-full ${className}`}>
      {/* The Stacked Bar */}
      <div
        className="w-full bg-paper-sunken flex overflow-hidden border border-rule-subtle rounded-[2px]"
        style={{ height }}
        role="progressbar"
        aria-label="Findings severity distribution"
      >
        {total === 0 ? (
          <div className="w-full h-full bg-paper-sunken flex items-center justify-center text-[10px] font-mono text-ink-muted">
            NO FINDINGS
          </div>
        ) : (
          segments.map((seg) => {
            if (seg.count === 0) return null;
            const pct = (seg.count / total) * 100;
            return (
              <div
                key={seg.key}
                style={{ width: `${pct}%`, backgroundColor: seg.color }}
                className="h-full relative group transition-all duration-120 border-r border-paper-surface last:border-r-0"
                title={`${seg.label}: ${seg.count} (${pct.toFixed(1)}%)`}
              />
            );
          })
        )}
      </div>

      {/* Legend & Count Breakdown */}
      {showLegend && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2 pt-2 border-t border-rule-subtle">
          {segments.map((seg) => {
            const pct = total > 0 ? ((seg.count / total) * 100).toFixed(0) : 0;
            return (
              <div key={seg.key} className="flex items-center gap-1.5 font-mono text-xs">
                <span style={{ color: seg.color }} aria-hidden="true" className="text-xs">
                  {seg.glyph}
                </span>
                <span className="text-ink-muted uppercase">{seg.label}:</span>
                <span className="font-semibold text-ink">{seg.count}</span>
                <span className="text-ink-faint text-[10px]">({pct}%)</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
