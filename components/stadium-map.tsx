import { cn } from "@/lib/utils";
import { densityHex } from "@/components/priority-pill";
import type { Zone } from "@/lib/mock-data";

/**
 * Top-down stadium bowl — 8 curved annular segments around a marked pitch.
 * Pure SVG, flat fills, no glow. Interactive when `onSelect` is provided.
 */

const CX = 200;
const CY = 150;
const R_OUT = { x: 186, y: 136 };
const R_IN = { x: 112, y: 78 };
const SEG_SPAN = 45; // degrees per zone
const SEG_GAP = 5; // degrees between zones

// SVG angles: y-axis points down, so -90° = top (North).
const ZONE_ANGLE: Record<string, number> = {
  N: -90,
  NE: -45,
  E: 0,
  SE: 45,
  S: 90,
  SW: 135,
  W: 180,
  NW: -135,
};

function pt(rx: number, ry: number, deg: number): [number, number] {
  const r = (deg * Math.PI) / 180;
  return [CX + rx * Math.cos(r), CY + ry * Math.sin(r)];
}

function segPath(centerDeg: number): string {
  const half = (SEG_SPAN - SEG_GAP) / 2;
  const a0 = centerDeg - half;
  const a1 = centerDeg + half;
  const outer: string[] = [];
  for (let a = a0; a <= a1 + 0.01; a += 2.5) {
    const [x, y] = pt(R_OUT.x, R_OUT.y, a);
    outer.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const inner: string[] = [];
  for (let a = a1; a >= a0 - 0.01; a -= 2.5) {
    const [x, y] = pt(R_IN.x, R_IN.y, a);
    inner.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `M${outer.join("L")}L${inner.join("L")}Z`;
}

interface StadiumMapProps {
  zones: Zone[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  highlightIds?: string[];
  compact?: boolean;
  className?: string;
}

export function StadiumMap({
  zones,
  selectedId,
  onSelect,
  highlightIds,
  compact,
  className,
}: StadiumMapProps) {
  return (
    <svg
      viewBox="0 0 400 300"
      className={cn("h-auto w-full select-none", className)}
      role="img"
      aria-label="Stadium crowd density map"
    >
      {/* Outer rim */}
      <ellipse
        cx={CX}
        cy={CY}
        rx={R_OUT.x + 8}
        ry={R_OUT.y + 8}
        fill="none"
        stroke="rgba(255,255,255,0.07)"
        strokeWidth="1"
      />

      {/* Zone segments */}
      {zones.map((zone) => {
        const angle = ZONE_ANGLE[zone.id];
        if (angle === undefined) return null;
        const hex = densityHex[zone.density];
        const selected = zone.id === selectedId;
        const highlighted = !!highlightIds?.includes(zone.id);
        const emphasize = selected || highlighted;
        const [lx, ly] = pt(
          (R_OUT.x + R_IN.x) / 2,
          (R_OUT.y + R_IN.y) / 2,
          angle
        );

        return (
          <g
            key={zone.id}
            onClick={onSelect ? () => onSelect(zone.id) : undefined}
            className={cn(
              onSelect &&
                "cursor-pointer transition-[filter] hover:brightness-150"
            )}
          >
            <path
              d={segPath(angle)}
              fill={hex}
              fillOpacity={emphasize ? 0.38 : 0.16}
              stroke={hex}
              strokeOpacity={emphasize ? 1 : 0.45}
              strokeWidth={emphasize ? 1.8 : 1}
              strokeLinejoin="round"
            />
            <text
              x={lx}
              y={ly - (compact ? 2 : 4)}
              textAnchor="middle"
              className="font-data"
              fontSize={compact ? 11 : 13}
              fontWeight={600}
              fill={hex}
            >
              {zone.value}%
            </text>
            <text
              x={lx}
              y={ly + (compact ? 9 : 11)}
              textAnchor="middle"
              fontSize={compact ? 7 : 8}
              letterSpacing="1.5"
              fill={emphasize ? hex : "#9AA5B8"}
            >
              {zone.id}
            </text>
          </g>
        );
      })}

      {/* Pitch */}
      <g>
        <rect
          x={140}
          y={110}
          width={120}
          height={80}
          rx={6}
          fill="#0F2A1B"
          stroke="#1F6B40"
          strokeWidth="1.2"
        />
        <line
          x1={200}
          y1={110}
          x2={200}
          y2={190}
          stroke="#1F6B40"
          strokeWidth="1"
        />
        <circle
          cx={200}
          cy={150}
          r={13}
          fill="none"
          stroke="#1F6B40"
          strokeWidth="1"
        />
        <rect
          x={140}
          y={131}
          width={17}
          height={38}
          fill="none"
          stroke="#1F6B40"
          strokeWidth="1"
        />
        <rect
          x={243}
          y={131}
          width={17}
          height={38}
          fill="none"
          stroke="#1F6B40"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
}

export function DensityLegend({ className }: { className?: string }) {
  const items = [
    { label: "Low", hex: densityHex.low },
    { label: "Moderate", hex: densityHex.moderate },
    { label: "High", hex: densityHex.high },
  ];
  return (
    <div className={cn("flex items-center gap-4", className)}>
      {items.map((i) => (
        <span key={i.label} className="inline-flex items-center gap-1.5">
          <span
            className="size-2.5 rounded-[3px]"
            style={{ backgroundColor: i.hex }}
          />
          <span className="text-[12px] text-fg-muted">{i.label}</span>
        </span>
      ))}
    </div>
  );
}
