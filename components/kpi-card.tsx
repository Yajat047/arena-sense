"use client";

import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useCountUp } from "@/lib/anim";
import { cn } from "@/lib/utils";
import type { KpiDatum } from "@/lib/mock-data";

const toneText = {
  accent: "text-accent",
  warn: "text-warn",
  danger: "text-danger",
  info: "text-info",
} as const;

const trendIcon = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  flat: Minus,
} as const;

export function KpiCard({ kpi }: { kpi: KpiDatum }) {
  const ref = useCountUp(kpi.value, { decimals: kpi.decimals ?? 0 });
  const Trend = trendIcon[kpi.trendDir];

  return (
    <Card className="as-reveal p-5">
      <div className="flex items-start justify-between">
        <span className="caption text-fg-muted">{kpi.label}</span>
        <span
          className={cn(
            "inline-flex items-center gap-1 text-[11px] font-medium",
            kpi.trendDir === "flat" ? "text-fg-faint" : toneText[kpi.tone]
          )}
        >
          <Trend className="size-3" />
        </span>
      </div>

      <div className="mt-3 flex items-baseline gap-1.5">
        {kpi.display ? (
          <span
            className={cn(
              "font-data text-[32px] font-medium leading-none tabular-nums",
              toneText[kpi.tone]
            )}
          >
            {kpi.display}
          </span>
        ) : (
          <span
            className={cn(
              "font-data text-[32px] font-medium leading-none tabular-nums",
              toneText[kpi.tone]
            )}
          >
            <span ref={ref}>0</span>
          </span>
        )}
        {kpi.suffix && (
          <span className="font-data text-sm text-fg-muted">{kpi.suffix}</span>
        )}
      </div>

      <p className="mt-2 text-[12px] text-fg-muted">{kpi.trend}</p>
    </Card>
  );
}
