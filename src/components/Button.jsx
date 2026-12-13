import React from "react";

/**
 * Technical manual button with exactly 3 variants:
 * - primary: solid deep teal #0E5A52, paper text, 2px radius, 40px height, active translate & hard shadow
 * - secondary: transparent, 1px ink border, ink text, sunken hover
 * - ghost: no border, underlined on hover
 */
export function Button({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  disabled = false,
  className = "",
  onClick,
  icon,
  iconPosition = "left",
  ...props
}) {
  const baseStyles =
    "inline-flex items-center justify-center font-sans font-semibold rounded-[2px] transition-colors duration-120 select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal focus-visible:outline-offset-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none";

  const sizeStyles = {
    sm: "h-[32px] px-3 text-xs tracking-wider uppercase font-mono",
    md: "h-[40px] px-4 text-sm",
    lg: "h-[44px] px-6 text-base",
  };

  const variantStyles = {
    primary:
      "bg-teal text-paper-surface hover:bg-teal-hover active:translate-y-[1px] active:shadow-hard-press border border-transparent shadow-none",
    secondary:
      "bg-transparent border border-ink text-ink hover:bg-paper-sunken active:translate-y-[1px]",
    ghost:
      "bg-transparent border-0 text-ink hover:underline p-0 h-auto font-normal text-sm hover:text-teal",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${baseStyles} ${sizeStyles[size] || sizeStyles.md} ${variantStyles[variant] || variantStyles.primary} ${className}`}
      {...props}
    >
      {icon && iconPosition === "left" && (
        <span className="mr-2 inline-flex items-center">{icon}</span>
      )}
      <span>{children}</span>
      {icon && iconPosition === "right" && (
        <span className="ml-2 inline-flex items-center">{icon}</span>
      )}
    </button>
  );
}
