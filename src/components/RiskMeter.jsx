import React from "react";
import { getRiskTier } from "../lib/riskScore.js";

/**
 * Plain SVG Risk Meter (0-100 gauge) drawn without external libraries.
 */
export function RiskMeter({ score = 0, size = 180, className = "" }) {
  const safeScore = Math.min(100, Math.max(0, Number(score) || 0));
  const tier = getRiskTier(safeScore);

  // Gauge geometry: half-circle arc from -180 deg to 0 deg (or -140 to 140 deg)
  const radius = 64;
  const cx = 90;
  const cy = 85;
  const strokeWidth = 10;

  // Arc length for 240-degree sweep (from 150 deg to 390 deg)
  const startAngle = 140;
  const endAngle = 400;
  const totalSweep = endAngle - startAngle; // 260 deg

  const polarToCartesian = (centerX, centerY, r, angleInDegrees) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + r * Math.cos(angleInRadians),
      y: centerY + r * Math.sin(angleInRadians),
    };
  };

  const describeArc = (x, y, r, startA, endA) => {
    const start = polarToCartesian(x, y, r, endA);
    const end = polarToCartesian(x, y, r, startA);
    const arcSweep = endA - startA <= 180 ? "0" : "1";
    return ["M", start.x, start.y, "A", r, r, 0, arcSweep, 0, end.x, end.y].join(" ");
  };

  const currentAngle = startAngle + (safeScore / 100) * totalSweep;
  const needlePoint = polarToCartesian(cx, cy, radius - 14, currentAngle);

  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      <div className="relative" style={{ width: size, height: size * 0.85 }}>
        <svg
          viewBox="0 0 180 150"
          className="w-full h-full overflow-visible"
          role="img"
          aria-label={`Quantum risk score meter: ${safeScore} out of 100`}
        >
          {/* Background Track */}
          <path
            d={describeArc(cx, cy, radius, startAngle, endAngle)}
            fill="none"
            stroke="#E9E5DA"
            strokeWidth={strokeWidth}
            strokeLinecap="square"
          />

          {/* Active Colored Arc */}
          {safeScore > 0 && (
            <path
              d={describeArc(cx, cy, radius, startAngle, currentAngle)}
              fill="none"
              stroke={tier.color}
              strokeWidth={strokeWidth}
              strokeLinecap="square"
            />
          )}

          {/* Calibrated Tick Marks at 0, 40, 70, 100 */}
          {[0, 25, 50, 75, 100].map((tick) => {
            const angle = startAngle + (tick / 100) * totalSweep;
            const p1 = polarToCartesian(cx, cy, radius - 7, angle);
            const p2 = polarToCartesian(cx, cy, radius + 7, angle);
            return (
              <line
                key={tick}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#1C2024"
                strokeWidth={1.5}
              />
            );
          })}

          {/* Center Hub & Needle */}
          <circle cx={cx} cy={cy} r="4" fill="#1C2024" />
          <line
            x1={cx}
            y1={cy}
            x2={needlePoint.x}
            y2={needlePoint.y}
            stroke="#1C2024"
            strokeWidth="2.5"
            strokeLinecap="square"
          />

          {/* Score Text */}
          <text
            x={cx}
            y={cy + 34}
            textAnchor="middle"
            className="font-mono font-bold text-3xl fill-ink"
            style={{ fontSize: "32px", fontFamily: '"IBM Plex Mono", monospace' }}
          >
            {safeScore}
          </text>
          <text
            x={cx}
            y={cy + 50}
            textAnchor="middle"
            className="font-mono text-[10px] fill-ink-muted uppercase tracking-wider"
          >
            / 100 INDEX
          </text>
        </svg>
      </div>

      <div className="mt-1">
        <span
          className="inline-block px-2 py-0.5 font-mono text-xs font-semibold uppercase tracking-[0.04em] rounded-[2px]"
          style={{
            backgroundColor: `${tier.color}15`,
            color: tier.color,
            border: `1px solid ${tier.color}40`,
          }}
        >
          {tier.label}
        </span>
        <p className="text-xs text-ink-muted mt-1 max-w-[240px] leading-relaxed">
          {tier.description}
        </p>
      </div>
    </div>
  );
}
