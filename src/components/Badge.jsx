import React from "react";

/**
 * Rectangular, 2px radius, mono 12px uppercase badge with flat tint backgrounds.
 */
export function Badge({
  children,
  variant = "neutral",
  size = "md",
  className = "",
  ...props
}) {
  const sizeStyles = {
    sm: "px-1.5 py-0.5 text-[10px]",
    md: "px-2 py-0.5 text-[11px]",
    lg: "px-2.5 py-1 text-xs",
  };

  const variantStyles = {
    neutral: "bg-paper-sunken text-ink border border-rule-subtle",
    teal: "bg-teal-tint text-teal border border-teal/20",
    critical: "bg-sev-critbg text-sev-critical border border-sev-critical/30",
    high: "bg-sev-highbg text-sev-high border border-sev-high/30",
    medium: "bg-sev-medbg text-sev-medium border border-sev-medium/30",
    low: "bg-sev-lowbg text-sev-low border border-sev-low/30",
    outline: "bg-transparent text-ink border border-ink",
    planned: "bg-paper-sunken text-ink-muted border border-dashed border-rule-subtle",
  };

  return (
    <span
      className={`inline-flex items-center font-mono font-medium uppercase tracking-[0.04em] rounded-[2px] ${sizeStyles[size] || sizeStyles.md} ${variantStyles[variant] || variantStyles.neutral} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
