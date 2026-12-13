import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Icon } from "./Icon.jsx";

export function Header() {
  const location = useLocation();

  const navLinks = [
    { to: "/", label: "New Scan" },
    { to: "/about", label: "About & Literature" },
    { to: "/styleguide", label: "Styleguide" },
  ];

  return (
    <header className="w-full bg-paper-surface border-b border-rule-subtle sticky top-0 z-30 select-none">
      {/* Top Academic Department Watermark */}
      <div className="bg-paper-sunken border-b border-rule-subtle px-4 py-1 text-[11px] font-mono text-ink-muted flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-ink">PICT PUNE</span>
          <span className="text-rule-subtle">|</span>
          <span>Dept. of Information Technology</span>
          <span className="text-rule-subtle">|</span>
          <span>B.E. Final Year Project 2026–27</span>
        </div>
        <div className="hidden sm:block text-[10px] text-ink-faint">
          NIST FIPS 203 / 204 / 205 COMPLIANCE AUDIT
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-container mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 text-left group">
          <div className="w-8 h-8 rounded-[2px] bg-teal text-paper-surface flex items-center justify-center font-mono font-bold text-sm">
            Q
          </div>
          <div>
            <div className="font-mono text-xs uppercase font-bold tracking-[0.04em] text-ink group-hover:text-teal transition-colors">
              Quantum-Readiness Code Scanner
            </div>
            <div className="text-[11px] text-ink-muted leading-none">
              Static Cryptographic Discovery for Legacy Systems
            </div>
          </div>
        </Link>

        {/* Links */}
        <nav className="flex items-center gap-1 sm:gap-2">
          {navLinks.map((link) => {
            const isActive =
              link.to === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(link.to);

            return (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-1.5 font-mono text-xs uppercase tracking-[0.04em] rounded-[2px] transition-colors duration-120 ${
                  isActive
                    ? "bg-teal-tint text-teal font-semibold border border-teal/30"
                    : "text-ink hover:text-teal hover:bg-paper-sunken border border-transparent"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
