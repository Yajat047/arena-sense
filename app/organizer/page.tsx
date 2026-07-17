"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  RefreshCw,
  CloudSun,
  Droplets,
  Wind,
  Thermometer,
  ArrowRight,
  WifiOff,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { KpiCard } from "@/components/kpi-card";
import { IncidentCard } from "@/components/incident-card";
import { DensityLegend } from "@/components/stadium-map";
import { StadiumView } from "@/components/stadium-view";
import { Sparkline } from "@/components/sparkline";
import { Reveal } from "@/components/reveal";
import { SectionHeader, AiTag } from "@/components/section-header";
import { LiveDot } from "@/components/live-dot";
import { densityHex } from "@/components/priority-pill";
import { useSim, type SimState } from "@/lib/use-sim";
import { useActions } from "@/lib/use-actions";
import {
  incidents,
  staffingRecommendations,
  weatherAdvisory,
  type KpiDatum,
} from "@/lib/mock-data";

const recTone = {
  danger: "border-l-danger",
  warn: "border-l-warn",
  accent: "border-l-accent",
} as const;

function buildKpis(sim: SimState): KpiDatum[] {
  const { attendance, waitMin, incidents: inc, gatesOpen, gatesTotal } =
    sim.kpis;
  return [
    {
      id: "attendance",
      label: "Attendance",
      value: attendance,
      tone: "info",
      trend: sim.live ? `phase: ${sim.phase}` : "static fallback",
      trendDir: "up",
    },
    {
      id: "wait",
      label: "Avg Wait Time",
      value: waitMin,
      suffix: "min",
      decimals: 1,
      tone: waitMin >= 5.5 ? "danger" : waitMin >= 3.5 ? "warn" : "accent",
      trend: waitMin >= 3.5 ? "above 3.5 target" : "within target",
      trendDir: waitMin >= 3.5 ? "up" : "flat",
    },
    {
      id: "incidents",
      label: "Active Incidents",
      value: inc,
      tone: inc >= 7 ? "danger" : "warn",
      trend: "2 high priority",
      trendDir: inc >= 7 ? "up" : "flat",
    },
    {
      id: "gates",
      label: "Gates Open",
      value: gatesOpen,
      display: `${gatesOpen}/${gatesTotal}`,
      tone: "accent",
      trend: `${gatesTotal - gatesOpen} in setup`,
      trendDir: "flat",
    },
  ];
}

function buildBrief(sim: SimState, variant: number): string {
  const sorted = [...sim.zones].sort((a, b) => b.value - a.value);
  const peak = sorted[0];
  const second = sorted[1];
  const quiet = sorted[sorted.length - 1];
  const { attendance, waitMin, incidents: inc } = sim.kpis;
  const rising = sim.zones.filter((z) => z.slope > 0.15).map((z) => z.id);

  if (variant % 2 === 0) {
    return (
      `Operations are in the ${sim.phase} phase with ${attendance.toLocaleString()} fans on site. ` +
      `${peak.name} is the primary pressure point at ${peak.value}% load` +
      (peak.value >= 75 ? " — auxiliary lanes recommended" : "") +
      `, with ${second.name} next at ${second.value}%. ` +
      `Average gate wait is ${waitMin.toFixed(1)} min and ${inc} incidents are active. ` +
      (rising.length
        ? `Density is climbing in ${rising.join(", ")}; pre-position stewards there. `
        : "No zone shows a sustained upward trend. ") +
      `${quiet.name} (${quiet.value}%) has the most absorption capacity for rerouting.`
    );
  }
  return (
    `Status ${peak.value >= 80 ? "elevated" : "nominal"} during ${sim.phase}. ` +
    `Attendance ${attendance.toLocaleString()} · wait ${waitMin.toFixed(1)} min · ${inc} active incidents. ` +
    `Watch ${peak.name} (${peak.value}%)` +
    (rising.length ? ` and rising zones ${rising.join(", ")}` : "") +
    `. Recommended focus for the next 15 minutes: relieve ${peak.name} turnstiles, ` +
    `shift flow toward ${quiet.name} (${quiet.value}%), and hold medical coverage near ${second.name}.`
  );
}

export default function OrganizerDashboard() {
  const sim = useSim();
  const [selectedId, setSelectedId] = useState("S");
  const [briefVariant, setBriefVariant] = useState(0);
  const { statuses, setStatus } = useActions("incident");

  const kpis = useMemo(() => buildKpis(sim), [sim]);
  const brief = useMemo(
    () => buildBrief(sim, briefVariant),
    [sim, briefVariant]
  );

  const zone = sim.zones.find((z) => z.id === selectedId) ?? sim.zones[0];
  const history = sim.history[zone.id] ?? [];

  return (
    <Reveal className="space-y-5">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-fg">
            Command Center
          </h1>
          <p className="text-[13px] text-fg-muted">
            MetLife Stadium · Argentina vs France · Live operations
          </p>
        </div>
        {sim.live ? (
          <LiveDot label={`Sim live · ${sim.phase}`} />
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[11px] text-fg-faint">
            <WifiOff className="size-3.5" />
            Sim offline · run `npm run sim`
          </span>
        )}
      </div>

      {/* Weather advisory banner */}
      <Card className="as-reveal flex flex-col gap-3 border-l-2 border-l-info p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-[10px] border border-line bg-elevated">
            <CloudSun className="size-5 text-info" />
          </span>
          <div>
            <div className="mb-0.5 flex items-center gap-2">
              <AiTag />
              <span className="caption text-fg-faint">Weather Advisory</span>
            </div>
            <p className="text-[13px] text-fg-muted">
              {weatherAdvisory.advisory}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-4 border-t border-line pt-3 sm:border-t-0 sm:pt-0">
          <WeatherStat icon={Thermometer} value={weatherAdvisory.temp} />
          <WeatherStat icon={Droplets} value={weatherAdvisory.humidity} />
          <WeatherStat icon={Wind} value={weatherAdvisory.wind} />
        </div>
      </Card>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.id} kpi={kpi} />
        ))}
      </div>

      {/* Row 2: 3D heatmap + situation brief */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="as-reveal p-5 lg:col-span-7">
          <SectionHeader
            eyebrow="Live · 3D · click a stand"
            title="Crowd Heatmap"
            action={<DensityLegend className="hidden sm:flex" />}
          />
          <StadiumView
            zones={sim.zones}
            selectedId={selectedId}
            onSelect={setSelectedId}
            ratio="16 / 9"
          />
          {/* Selected zone strip */}
          <div className="mt-3 flex items-center gap-4 rounded-[10px] border border-line bg-canvas p-3">
            <div className="min-w-0 shrink-0">
              <p className="caption text-fg-faint">{zone.id} Zone</p>
              <p className="truncate text-[13px] font-semibold text-fg">
                {zone.name}
              </p>
              <p
                className="font-data text-xl font-medium tabular-nums"
                style={{ color: densityHex[zone.density] }}
              >
                {zone.value}%
              </p>
            </div>
            <div className="min-w-0 flex-1">
              <Sparkline
                data={history}
                color={densityHex[zone.density]}
                height={56}
              />
            </div>
          </div>
        </Card>

        <Card className="as-reveal flex flex-col p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AiTag />
              <span className="caption text-fg-faint">Situation Brief</span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setBriefVariant((v) => v + 1)}
            >
              <RefreshCw className="size-3.5" />
              Regenerate
            </Button>
          </div>
          <p className="flex-1 text-[13px] leading-relaxed text-fg-muted">
            {brief}
          </p>
          <div className="mt-4 flex items-center gap-2 border-t border-line pt-3">
            <LiveDot />
            <span className="font-data text-[11px] text-fg-faint">
              {sim.live
                ? "Generated from live simulation state"
                : "Generated from static fallback"}
            </span>
          </div>
        </Card>
      </div>

      {/* Row 3: incidents + staffing */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHeader
            eyebrow="Auto-categorized"
            title="Incident Feed"
            action={
              <Button asChild size="sm" variant="ghost">
                <Link href="/staff">
                  Full feed
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            }
          />
          <div className="space-y-3">
            {incidents.slice(0, 4).map((inc, i) => (
              <IncidentCard
                key={inc.id}
                incident={inc}
                defaultExpanded={i === 0}
                status={statuses[inc.id]}
                onAction={setStatus}
              />
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <SectionHeader eyebrow="Predictive" title="AI Staffing" />
          <div className="space-y-3">
            {staffingRecommendations.map((rec) => (
              <Card
                key={rec.id}
                className={`as-reveal border-l-2 p-4 ${recTone[rec.tone]}`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-fg">{rec.zone}</p>
                  <span className="font-data text-[11px] text-fg-faint">
                    {rec.window}
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] text-fg-muted">{rec.action}</p>
                <p className="mt-2 text-[12px] font-medium text-accent">
                  {rec.delta}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function WeatherStat({
  icon: Icon,
  value,
}: {
  icon: typeof Thermometer;
  value: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-fg">
      <Icon className="size-4 text-fg-faint" />
      <span className="font-data">{value}</span>
    </span>
  );
}
