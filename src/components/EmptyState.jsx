import React from "react";
import { Icon } from "./Icon.jsx";
import { Button } from "./Button.jsx";

export function EmptyState({
  title = "No Data Available",
  description = "No records matched your criteria.",
  icon = "file",
  actionLabel,
  onAction,
  status = "neutral", // "neutral" | "success" | "error"
  className = "",
}) {
  const statusStyles = {
    neutral: "border-rule-subtle bg-paper-surface",
    success: "border-sev-low/40 bg-sev-lowbg/30",
    error: "border-sev-critical/40 bg-sev-critbg/30",
  };

  const iconColors = {
    neutral: "text-ink-muted",
    success: "text-sev-low",
    error: "text-sev-critical",
  };

  return (
    <div
      className={`border rounded-[2px] p-8 text-center flex flex-col items-center justify-center max-w-lg mx-auto ${statusStyles[status]} ${className}`}
    >
      <div className={`p-3 rounded-[2px] bg-paper-sunken border border-rule-subtle mb-3 ${iconColors[status]}`}>
        <Icon name={icon} size={28} />
      </div>

      <h3 className="font-mono text-sm uppercase tracking-[0.04em] font-semibold text-ink mb-1">
        {title}
      </h3>

      <p className="text-xs text-ink-muted max-w-md leading-relaxed mb-4">
        {description}
      </p>

      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
