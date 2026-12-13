import React from "react";

export function Tabs({ tabs = [], activeTab, onChange, className = "" }) {
  return (
    <div
      role="tablist"
      className={`inline-flex p-1 bg-paper-sunken border border-rule-subtle rounded-[2px] ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`tabpanel-${tab.id}`}
            onClick={() => onChange(tab.id)}
            className={`px-4 py-2 font-mono text-xs uppercase tracking-[0.04em] font-medium rounded-[2px] transition-colors duration-120 select-none flex items-center gap-2 ${
              isActive
                ? "bg-paper-surface text-ink font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.05)] border border-rule-subtle"
                : "text-ink-muted hover:text-ink hover:bg-paper-canvas/50"
            }`}
          >
            {tab.icon && <span className="opacity-80">{tab.icon}</span>}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
