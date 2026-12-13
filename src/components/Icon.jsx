import React from "react";

/**
 * Hand-crafted 16x16 SVG icons with 1.5px stroke, square caps, and zero emoji.
 */
export function Icon({ name, className = "", size = 16, ...props }) {
  const strokeWidth = 1.5;

  const iconMap = {
    upload: (
      <>
        <path d="M8 11V2M8 2L5 5M8 2L11 5" />
        <path d="M2 10v4h12v-4" />
      </>
    ),
    link: (
      <>
        <path d="M7 9a3 3 0 0 1 4.2 0l1.8 1.8a3 3 0 0 1-4.2 4.2l-1-1" />
        <path d="M9 7a3 3 0 0 1-4.2 0L3 5.2a3 3 0 0 1 4.2-4.2l1 1" />
      </>
    ),
    file: (
      <>
        <path d="M3 2h7l4 4v8H3V2z" />
        <path d="M10 2v4h4" />
      </>
    ),
    warning: (
      <>
        <path d="M8 2L1 14h14L8 2z" />
        <line x1="8" y1="6" x2="8" y2="10" />
        <rect x="7.5" y="11.5" width="1" height="1" fill="currentColor" />
      </>
    ),
    check: (
      <path d="M3 8.5l3.5 3.5L13 4" />
    ),
    chevron: (
      <path d="M6 3.5L10.5 8 6 12.5" />
    ),
    chevronDown: (
      <path d="M3.5 6L8 10.5 12.5 6" />
    ),
    copy: (
      <>
        <rect x="5" y="5" width="9" height="9" />
        <path d="M3 11H2V2h9v1" />
      </>
    ),
    download: (
      <>
        <path d="M8 2v9M8 11L5 8M8 11l3-3" />
        <path d="M2 11v3h12v-3" />
      </>
    ),
    search: (
      <>
        <circle cx="7" cy="7" r="4.5" />
        <line x1="10.5" y1="10.5" x2="14" y2="14" />
      </>
    ),
    close: (
      <>
        <line x1="3" y1="3" x2="13" y2="13" />
        <line x1="13" y1="3" x2="3" y2="13" />
      </>
    ),
    info: (
      <>
        <circle cx="8" cy="8" r="6" />
        <line x1="8" y1="7" x2="8" y2="11" />
        <rect x="7.5" y="4.5" width="1" height="1" fill="currentColor" />
      </>
    ),
    sort: (
      <>
        <path d="M5 6l3-3 3 3" />
        <path d="M5 10l3 3 3-3" />
      </>
    ),
    refresh: (
      <>
        <path d="M2.5 8a5.5 5.5 0 0 1 9.4-3.9L14 6" />
        <path d="M14 2v4h-4" />
        <path d="M13.5 8a5.5 5.5 0 0 1-9.4 3.9L2 10" />
        <path d="M2 14v-4h4" />
      </>
    ),
    arrowRight: (
      <>
        <line x1="2" y1="8" x2="14" y2="8" />
        <path d="M10 4l4 4-4 4" />
      </>
    ),
  };

  const content = iconMap[name] || iconMap.info;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={`inline-block flex-shrink-0 align-middle ${className}`}
      aria-hidden="true"
      {...props}
    >
      {content}
    </svg>
  );
}
