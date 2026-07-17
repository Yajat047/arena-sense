import { densityHex } from "@/components/priority-pill";
import type { Density } from "@/lib/mock-data";

interface StripItem {
  label: string;
  value: number;
  density: Density;
}

/** Compact segmented density bar for the fan home. */
export function DensityStrip({ items }: { items: StripItem[] }) {
  return (
    <div className="space-y-2.5">
      <div className="flex h-2 overflow-hidden rounded-full">
        {items.map((i) => (
          <div
            key={i.label}
            className="h-full flex-1"
            style={{ backgroundColor: densityHex[i.density] }}
          />
        ))}
      </div>
      <div className="flex justify-between">
        {items.map((i) => (
          <div key={i.label} className="flex flex-col items-center gap-0.5">
            <span className="text-[11px] text-fg-muted">{i.label}</span>
            <span
              className="font-data text-[12px] font-medium tabular-nums"
              style={{ color: densityHex[i.density] }}
            >
              {i.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
