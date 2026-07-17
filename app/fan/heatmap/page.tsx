"use client";

import { useState } from "react";
import Link from "next/link";
import { Navigation, TrendingUp, WifiOff } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DensityLegend } from "@/components/stadium-map";
import { StadiumView } from "@/components/stadium-view";
import { Sparkline } from "@/components/sparkline";
import { LiveDot } from "@/components/live-dot";
import { AiTag } from "@/components/section-header";
import {
  densityTone,
  densityLabel,
  densityHex,
} from "@/components/priority-pill";
import { useSim } from "@/lib/use-sim";

export default function HeatmapPage() {
  const [selectedId, setSelectedId] = useState("S");
  const sim = useSim();
  const zone = sim.zones.find((z) => z.id === selectedId) ?? sim.zones[0];
  const history = sim.history[zone.id] ?? [];

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-fg">
            Crowd Density
          </h1>
          <p className="text-[13px] text-fg-muted">
            Tap a stand on the 3D model for live stats
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          {sim.live ? (
            <>
              <LiveDot label="Sim Live" />
              <span className="font-data text-[11px] capitalize text-fg-faint">
                {sim.phase}
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-fg-faint">
              <WifiOff className="size-3.5" />
              Sim offline · static
            </span>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5 lg:gap-5">
        <Card className="p-3 sm:p-4 lg:col-span-3">
          <StadiumView
            zones={sim.zones}
            selectedId={selectedId}
            onSelect={setSelectedId}
            ratio="16 / 12"
          />
          <DensityLegend className="mt-4 justify-center" />
        </Card>

        {/* Selected zone detail */}
        <Card className="h-fit p-5 lg:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <p className="caption text-fg-faint">{zone.id} Zone</p>
              <p className="font-display text-lg font-semibold text-fg">
                {zone.name}
              </p>
            </div>
            <div className="text-right">
              <span
                className="font-data text-3xl font-medium tabular-nums"
                style={{ color: densityHex[zone.density] }}
              >
                {zone.value}%
              </span>
              <div className="mt-1 flex justify-end">
                <Badge tone={densityTone[zone.density]}>
                  {densityLabel[zone.density]}
                </Badge>
              </div>
            </div>
          </div>

          {/* Live history graph */}
          <div className="mt-4 rounded-[10px] border border-line bg-canvas p-3">
            <div className="mb-1 flex items-center justify-between">
              <span className="caption text-fg-faint">
                Density · last {Math.max(1, Math.round((history.length * 2) / 60))} min
              </span>
              {sim.live && <LiveDot />}
            </div>
            <Sparkline data={history} color={densityHex[zone.density]} />
          </div>

          <div className="mt-4 rounded-[10px] border border-line bg-elevated/50 p-3.5">
            <div className="mb-2 flex items-center gap-2">
              <AiTag />
              <span className="caption text-fg-faint">Recommendation</span>
            </div>
            <p className="text-[13px] leading-relaxed text-fg">
              {zone.recommendation}
            </p>
          </div>

          <div className="mt-3 flex items-center gap-2 text-[12px] text-fg-muted">
            <TrendingUp className="size-3.5 shrink-0 text-info" />
            <span>{zone.trend}</span>
          </div>

          <Button asChild className="mt-4 w-full">
            <Link href="/fan/navigate">
              <Navigation className="size-4" />
              Navigate here
            </Link>
          </Button>
        </Card>
      </div>
    </div>
  );
}
