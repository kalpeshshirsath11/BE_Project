import React, { forwardRef } from "react";

export const Input = forwardRef(function Input(
  {
    label,
    id,
    type = "text",
    value,
    onChange,
    placeholder,
    error,
    helperText,
    isMono = false,
    className = "",
    disabled = false,
    required = false,
    prefix,
    ...props
  },
  ref
) {
  const inputId = id || (label ? `input-${label.toLowerCase().replace(/\s+/g, "-")}` : undefined);

  return (
    <div className={`w-full text-left ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-mono uppercase tracking-[0.04em] text-ink font-medium mb-1.5"
        >
          {label} {required && <span className="text-sev-critical">*</span>}
        </label>
      )}

      <div
        className={`relative flex items-center w-full h-[40px] rounded-[2px] bg-paper-surface border transition-colors duration-120 ${
          error
            ? "border-sev-critical focus-within:border-sev-critical focus-within:ring-1 focus-within:ring-sev-critical"
            : "border-ink focus-within:border-teal focus-within:ring-1 focus-within:ring-teal"
        } ${disabled ? "bg-paper-sunken text-ink-muted cursor-not-allowed" : ""}`}
      >
        {prefix && (
          <span className="pl-3 pr-1.5 font-mono text-xs text-ink-muted select-none pointer-events-none flex-shrink-0">
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={`w-full h-full bg-transparent border-0 ${
            prefix ? "pl-0.5" : "pl-3"
          } pr-3 text-sm text-ink placeholder:text-ink-faint outline-none ${
            isMono ? "font-mono text-xs" : "font-sans"
          }`}
          {...props}
        />
      </div>

      {error ? (
        <p className="mt-1.5 text-xs text-sev-critical font-mono flex items-center gap-1">
          <span aria-hidden="true">▲</span>
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p className="mt-1.5 text-xs text-ink-muted">{helperText}</p>
      ) : null}
    </div>
  );
});
