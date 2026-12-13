import React, { useState } from "react";
import { Icon } from "./Icon.jsx";

const SEVERITY_COLORS = {
  critical: "#A12A2A",
  high: "#C4621A",
  medium: "#A88A12",
  low: "#3F7D4E",
};

/**
 * Code snippet block with dark ink background #1C2024, line numbers,
 * highlighted matched line with a left severity-colored indicator bar.
 */
export function CodeBlock({
  snippet,
  highlightLine,
  severity = "high",
  filePath = "",
  language = "python",
  className = "",
}) {
  const [copied, setCopied] = useState(false);

  const startLine = snippet?.startLine || 1;
  const lines = snippet?.lines || [];
  const sevColor = SEVERITY_COLORS[severity?.toLowerCase()] || SEVERITY_COLORS.high;

  const handleCopy = () => {
    const text = lines.join("\n");
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`border border-rule-strong rounded-[2px] overflow-hidden bg-[#1C2024] text-[#FBF9F4] font-mono text-xs ${className}`}>
      {/* Code Header */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#14171A] border-b border-[#2D3339] text-[#8C949E]">
        <div className="flex items-center gap-2 overflow-hidden truncate">
          <Icon name="file" size={13} className="text-[#8C949E]" />
          <span className="font-mono text-[11px] truncate">{filePath || "Source Snippet"}</span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-[10px] uppercase tracking-wider text-[#8C949E]">
            {language}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 text-[11px] text-[#CFC9BA] hover:text-[#FFFFFF] transition-colors p-1"
            title="Copy code snippet"
            aria-label="Copy code snippet"
          >
            <Icon name={copied ? "check" : "copy"} size={13} />
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>

      {/* Code Body */}
      <div className="overflow-x-auto py-2">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((lineText, idx) => {
              const currentLineNumber = startLine + idx;
              const isHighlighted = currentLineNumber === highlightLine;

              return (
                <tr
                  key={currentLineNumber}
                  className={`transition-colors duration-75 ${
                    isHighlighted ? "bg-[#282F36]" : "hover:bg-[#23282E]"
                  }`}
                  style={
                    isHighlighted
                      ? {
                          borderLeft: `4px solid ${sevColor}`,
                        }
                      : {
                          borderLeft: "4px solid transparent",
                        }
                  }
                >
                  <td className="w-10 pl-2 pr-3 text-right text-[#5E6670] select-none text-[11px] align-top py-0.5">
                    {currentLineNumber}
                  </td>
                  <td className="pr-4 py-0.5 whitespace-pre font-mono text-[12px] leading-5 text-[#E9E5DA]">
                    {lineText || " "}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
