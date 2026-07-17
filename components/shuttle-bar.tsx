import { Progress } from "@/components/ui/progress";
import type { ShuttleLine } from "@/lib/mock-data";

function occTone(v: number): "accent" | "warn" | "danger" {
  if (v >= 75) return "danger";
  if (v >= 50) return "warn";
  return "accent";
}

/** Shuttle line occupancy row with fill bar + next-arrival. */
export function ShuttleBar({ line }: { line: ShuttleLine }) {
  const tone = occTone(line.occupancy);
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[13px]">
        <span className="font-medium text-fg">{line.name}</span>
        <span className="text-fg-muted">
          Next <span className="font-data text-fg">{line.next}</span>
        </span>
      </div>
      <div className="flex items-center gap-3">
        <Progress value={line.occupancy} tone={tone} className="h-2" />
        <span className="font-data w-9 shrink-0 text-right text-[12px] text-fg-muted tabular-nums">
          {line.occupancy}%
        </span>
      </div>
    </div>
  );
}
