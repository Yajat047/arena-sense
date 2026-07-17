"use client";

import { useRef, useState } from "react";

interface SparklineProps {
  data: number[];
  /** Stroke/fill hex — status color of the zone. */
  color: string;
  width?: number;
  height?: number;
  /** Fixed domain keeps the axis stable across live updates. */
  min?: number;
  max?: number;
  className?: string;
}

/**
 * Live area sparkline. Single series, status-colored mark, fixed 0–100
 * domain, hover crosshair + value tooltip. Text stays in text tokens.
 */
export function Sparkline({
  data,
  color,
  width = 260,
  height = 64,
  min = 0,
  max = 100,
  className,
}: SparklineProps) {
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const PAD_T = 6;
  const PAD_B = 4;
  const n = data.length;
  if (n < 2) {
    return (
      <div
        className={className}
        style={{ width: "100%", height }}
        aria-hidden
      />
    );
  }

  const x = (i: number) => (i / (n - 1)) * width;
  const y = (v: number) =>
    PAD_T + (1 - (v - min) / (max - min)) * (height - PAD_T - PAD_B);

  const linePts = data.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
  const linePath = `M${linePts.join("L")}`;
  const areaPath = `${linePath}L${width},${height - PAD_B}L0,${height - PAD_B}Z`;

  const hi = hover;
  const hv = hi !== null ? data[hi] : null;

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const frac = (e.clientX - rect.left) / rect.width;
    setHover(Math.round(Math.min(1, Math.max(0, frac)) * (n - 1)));
  }

  return (
    <div className={className} style={{ position: "relative" }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        style={{ width: "100%", height, display: "block", cursor: "crosshair" }}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label="Density history"
      >
        {/* baseline */}
        <line
          x1={0}
          y1={height - PAD_B}
          x2={width}
          y2={height - PAD_B}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />
        <path d={areaPath} fill={color} fillOpacity={0.12} />
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        {/* last-point marker with surface ring */}
        <circle
          cx={x(n - 1)}
          cy={y(data[n - 1])}
          r="4.5"
          fill="#121826"
        />
        <circle cx={x(n - 1)} cy={y(data[n - 1])} r="3" fill={color} />

        {/* hover crosshair */}
        {hi !== null && (
          <>
            <line
              x1={x(hi)}
              y1={PAD_T}
              x2={x(hi)}
              y2={height - PAD_B}
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1"
            />
            <circle cx={x(hi)} cy={y(data[hi])} r="4" fill="#121826" />
            <circle cx={x(hi)} cy={y(data[hi])} r="2.5" fill={color} />
          </>
        )}
      </svg>

      {hi !== null && hv !== null && (
        <div
          className="font-data pointer-events-none absolute rounded-md border border-line bg-elevated px-2 py-1 text-[11px] text-fg shadow-[0_4px_12px_rgba(0,0,0,0.4)]"
          style={{
            left: `${(hi / (n - 1)) * 100}%`,
            top: -4,
            transform: `translate(${hi > n * 0.7 ? "-110%" : "10%"}, -50%)`,
          }}
        >
          {hv.toFixed(0)}%
          <span className="ml-1.5 text-fg-faint">
            −{((n - 1 - hi) * 2)}s
          </span>
        </div>
      )}
    </div>
  );
}
