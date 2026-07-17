"use client";

import { useState } from "react";
import { Bus, TrainFront, Car, Bike, Leaf, Clock, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PillTabs } from "@/components/ui/pill-tabs";
import { ShuttleBar } from "@/components/shuttle-bar";
import { AiTag } from "@/components/section-header";
import { LiveDot } from "@/components/live-dot";
import { transitOptions, carbonTracker } from "@/lib/mock-data";
import { useSim } from "@/lib/use-sim";

function fmtNext(s: number) {
  const m = Math.floor(s / 60);
  return m >= 1 ? `${m} min` : `${s}s`;
}

const modeIcon = {
  shuttle: Bus,
  metro: TrainFront,
  rideshare: Car,
  bike: Bike,
} as const;

const tabs = [
  { value: "all", label: "All" },
  { value: "shuttle", label: "Shuttle" },
  { value: "metro", label: "Metro" },
  { value: "rideshare", label: "Rideshare" },
  { value: "bike", label: "Bike-share" },
];

export default function TransportPage() {
  const [tab, setTab] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const sim = useSim();
  const filtered =
    tab === "all"
      ? transitOptions
      : transitOptions.filter((o) => o.mode === tab);

  const chosen = transitOptions.find((o) => o.id === selectedId);
  const tripSaved = chosen
    ? parseFloat(chosen.carbonSaved)
    : carbonTracker.saved;

  return (
    <div className="space-y-4 pb-4">
      <div>
        <h1 className="font-display text-xl font-bold tracking-tight text-fg">
          Transportation Hub
        </h1>
        <p className="text-[13px] text-fg-muted">
          Ranked by carbon footprint &amp; travel time
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[360px_1fr] lg:items-start lg:gap-5">
      <div className="space-y-4">
      {/* Carbon tracker */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="caption text-fg-faint">
              Carbon Saved · {chosen ? chosen.name.split(" — ")[0] : "This Trip"}
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-data text-3xl font-medium tabular-nums text-accent">
                {tripSaved.toFixed(1)}
              </span>
              <span className="font-data text-sm text-fg-muted">kg CO₂</span>
            </div>
            <Badge tone="gold" className="mt-2">
              <Leaf className="size-3" />
              {carbonTracker.badge}
            </Badge>
          </div>
          <ProgressRing pct={carbonTracker.ringPct} />
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[12px] text-fg-muted">
          <span>
            Season total{" "}
            <span className="font-data text-fg">
              {carbonTracker.seasonSaved} kg
            </span>
          </span>
          <span>
            Rank{" "}
            <span className="font-data text-gold">#{carbonTracker.rank}</span>
          </span>
        </div>
      </Card>

      {/* Shuttle occupancy */}
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AiTag />
            <span className="caption text-fg-faint">Shuttle Occupancy</span>
          </div>
          {sim.live && <LiveDot label="Live" />}
        </div>
        <div className="space-y-4">
          {sim.shuttles.map((line) => (
            <ShuttleBar
              key={line.id}
              line={{
                id: line.id,
                name: line.name,
                occupancy: line.occupancy,
                next: fmtNext(line.nextSeconds),
              }}
            />
          ))}
        </div>
      </Card>
      </div>

      <div className="space-y-4">
      <PillTabs tabs={tabs} value={tab} onValueChange={setTab} />

      {/* Transit options */}
      <div className="space-y-3">
        {filtered.map((o) => {
          const Icon = modeIcon[o.mode];
          const isSelected = o.id === selectedId;
          return (
            <Card
              key={o.id}
              className={`p-4 transition-colors ${
                isSelected ? "border-accent/50" : ""
              }`}
            >
              <div className="flex items-center gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-[10px] border border-line bg-elevated">
                  <Icon className="size-5 text-info" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-fg">
                      {o.name}
                    </p>
                    {o.recommended && (
                      <Badge tone="accent" className="shrink-0">
                        AI Pick
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[12px] text-fg-muted">
                    {o.detail}
                  </p>
                  <div className="mt-1.5 flex items-center gap-3 text-[12px]">
                    <span className="inline-flex items-center gap-1 text-fg-muted">
                      <Clock className="size-3.5" />
                      <span className="font-data">{o.eta}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-gold">
                      <Leaf className="size-3.5" />
                      <span className="font-data">−{o.carbonSaved}</span>
                    </span>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={
                    isSelected
                      ? "subtle"
                      : o.recommended
                      ? "primary"
                      : "outline"
                  }
                  onClick={() => setSelectedId(isSelected ? null : o.id)}
                >
                  {isSelected ? (
                    <>
                      <Check className="size-4 text-accent" />
                      Selected
                    </>
                  ) : (
                    "Select"
                  )}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      </div>
      </div>
    </div>
  );
}

function ProgressRing({ pct }: { pct: number }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <div className="relative size-[76px] shrink-0">
      <svg viewBox="0 0 76 76" className="size-full -rotate-90">
        <circle
          cx="38"
          cy="38"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="6"
        />
        <circle
          cx="38"
          cy="38"
          r={r}
          fill="none"
          stroke="#00E5A0"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="font-data absolute inset-0 grid place-items-center text-sm font-medium text-accent">
        {pct}%
      </span>
    </div>
  );
}
