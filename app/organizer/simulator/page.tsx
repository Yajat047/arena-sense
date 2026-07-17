"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Play,
  ChevronLeft,
  Download,
  CheckCircle2,
  CloudLightning,
  ChevronDown,
  History,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StadiumView } from "@/components/stadium-view";
import { AiTag } from "@/components/section-header";
import {
  scenarioTypes,
  scenarioZones,
  scenarioResult as fallbackResult,
  type ScenarioResult,
} from "@/lib/mock-data";
import { useSim } from "@/lib/use-sim";

type Phase = "idle" | "running" | "done";

interface RunRow {
  _id: string;
  type: string;
  zone: string;
  duration: number;
  createdAt: string;
  result: { waitDelta: string };
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function SimulatorPage() {
  const [type, setType] = useState(scenarioTypes[0]);
  const [zone, setZone] = useState(scenarioZones[4]);
  const [duration, setDuration] = useState(30);
  const [weather, setWeather] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<ScenarioResult | null>(null);
  const [fromSim, setFromSim] = useState(false);
  const [recent, setRecent] = useState<RunRow[]>([]);

  const loadRecent = useCallback(() => {
    fetch("/api/scenarios", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => d.ok && setRecent(d.runs ?? []))
      .catch(() => {});
  }, []);

  useEffect(loadRecent, [loadRecent]);

  async function run() {
    setPhase("running");
    const config = { type, zone, duration, weather };
    const [res] = await Promise.all([
      fetch("/api/sim/scenario", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(config),
      })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .catch(() => null),
      delay(1100), // keep the shimmer readable
    ]);

    const projected: ScenarioResult = res?.ok
      ? {
          waitDelta: res.waitDelta,
          fansAffected: res.fansAffected,
          rerouteSuccess: res.rerouteSuccess,
          affectedZones: res.affectedZones,
          mitigations: res.mitigations,
        }
      : fallbackResult;

    setFromSim(!!res?.ok);
    setResult(projected);
    setPhase("done");

    // Persist the run (best-effort) and refresh history.
    fetch("/api/scenarios", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...config, result: projected }),
    })
      .then(() => loadRecent())
      .catch(() => {});
  }

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/organizer"
          className="mb-2 inline-flex items-center gap-1 text-[13px] text-fg-muted transition-colors hover:text-fg"
        >
          <ChevronLeft className="size-4" />
          Command Center
        </Link>
        <h1 className="font-display text-2xl font-bold tracking-tight text-fg">
          Scenario Simulator
        </h1>
        <p className="text-[13px] text-fg-muted">
          Model a disruption — impact is computed from the live simulation state
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Configure */}
        <div className="space-y-4 lg:col-span-5">
          <Card className="p-5">
            <p className="caption mb-4 text-fg-faint">Configure</p>

            <div className="space-y-4">
              <Field label="Scenario type">
                <Select value={type} onChange={setType} options={scenarioTypes} />
              </Field>

              <Field label="Affected zone">
                <Select value={zone} onChange={setZone} options={scenarioZones} />
              </Field>

              <Field label={`Duration · ${duration} min`}>
                <input
                  type="range"
                  min={5}
                  max={90}
                  step={5}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-elevated accent-accent"
                />
                <div className="mt-1 flex justify-between font-data text-[10px] text-fg-faint">
                  <span>5m</span>
                  <span>90m</span>
                </div>
              </Field>

              <button
                onClick={() => setWeather((w) => !w)}
                className="flex w-full items-center justify-between rounded-[10px] border border-line bg-elevated/50 p-3 text-left"
              >
                <span className="inline-flex items-center gap-2 text-[13px] text-fg">
                  <CloudLightning className="size-4 text-info" />
                  Compound weather event
                </span>
                <span
                  className={`relative h-5 w-9 rounded-full transition-colors ${
                    weather ? "bg-accent" : "bg-line-strong"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 size-4 rounded-full bg-canvas transition-transform ${
                      weather ? "translate-x-4" : "translate-x-0.5"
                    }`}
                  />
                </span>
              </button>
            </div>

            <Button
              className="mt-5 w-full"
              onClick={run}
              disabled={phase === "running"}
            >
              <Play className="size-4" />
              {phase === "running" ? "Running simulation…" : "Run Simulation"}
            </Button>
          </Card>

          {/* Recent runs (MongoDB) */}
          {recent.length > 0 && (
            <Card className="p-4">
              <div className="mb-3 flex items-center gap-2">
                <History className="size-3.5 text-fg-faint" />
                <span className="caption text-fg-faint">Recent Runs</span>
              </div>
              <ul className="space-y-2">
                {recent.map((r) => (
                  <li
                    key={r._id}
                    className="flex items-center justify-between gap-2 rounded-[8px] border border-line bg-elevated/40 px-3 py-2 text-[12px]"
                  >
                    <span className="min-w-0 truncate text-fg-muted">
                      {r.type} · {r.zone} · {r.duration}m
                    </span>
                    <span className="font-data shrink-0 text-danger">
                      {r.result?.waitDelta}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        {/* Impact */}
        <div className="lg:col-span-7">
          {phase === "idle" && <IdleState />}
          {phase === "running" && <RunningState />}
          {phase === "done" && result && (
            <ImpactReport
              type={type}
              zone={zone}
              duration={duration}
              result={result}
              fromSim={fromSim}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[12px] font-medium text-fg-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full appearance-none rounded-[10px] border border-line bg-elevated px-3.5 pr-9 text-sm text-fg outline-none focus:border-accent/60"
      >
        {options.map((o) => (
          <option key={o} value={o} className="bg-elevated">
            {o}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-fg-faint" />
    </div>
  );
}

function IdleState() {
  return (
    <Card className="flex h-full min-h-[320px] flex-col items-center justify-center p-8 text-center">
      <span className="grid size-12 place-items-center rounded-[12px] border border-line bg-elevated">
        <Play className="size-5 text-fg-faint" />
      </span>
      <p className="mt-4 text-sm font-medium text-fg">No simulation yet</p>
      <p className="mt-1 max-w-xs text-[13px] text-fg-muted">
        Configure a scenario and run it — the impact is projected off the live
        crowd state, not canned numbers.
      </p>
    </Card>
  );
}

function RunningState() {
  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center gap-2">
        <AiTag />
        <span className="caption text-fg-faint">Projecting impact…</span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="as-skeleton h-[86px] rounded-[10px]" />
        ))}
      </div>
      <div className="as-skeleton mt-3 h-52 rounded-[10px]" />
      <div className="mt-3 space-y-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="as-skeleton h-9 rounded-[8px]" />
        ))}
      </div>
    </Card>
  );
}

function ImpactReport({
  type,
  zone,
  duration,
  result,
  fromSim,
}: {
  type: string;
  zone: string;
  duration: number;
  result: ScenarioResult;
  fromSim: boolean;
}) {
  const sim = useSim();
  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AiTag />
          <span className="caption text-fg-faint">
            Impact Analysis {fromSim ? "· live state" : "· static"}
          </span>
        </div>
        <span className="font-data text-[11px] text-fg-faint">
          {type} · {zone} · {duration}m
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <ImpactStat label="Wait Time" value={result.waitDelta} tone="danger" />
        <ImpactStat
          label="Fans Affected"
          value={result.fansAffected}
          tone="warn"
        />
        <ImpactStat
          label="Reroute Success"
          value={result.rerouteSuccess}
          tone="accent"
        />
      </div>

      {/* 3D impact view */}
      <div className="mt-4 rounded-[10px] border border-line bg-canvas p-3">
        <p className="caption mb-2 text-fg-faint">
          Projected Zone Impact · highlighted stands
        </p>
        <StadiumView
          zones={sim.zones}
          highlightIds={result.affectedZones}
          ratio="16 / 9"
        />
      </div>

      <div className="mt-4">
        <p className="caption mb-2.5 text-fg-faint">Recommended Mitigations</p>
        <ol className="space-y-2">
          {result.mitigations.map((m, i) => (
            <li
              key={i}
              className="flex gap-2.5 rounded-[8px] border border-line bg-elevated/40 p-2.5 text-[13px]"
            >
              <span className="font-data mt-px text-[11px] text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-fg-muted">{m}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-5 flex gap-2">
        <Button className="flex-1">
          <CheckCircle2 className="size-4" />
          Apply Plan
        </Button>
        <Button variant="outline" className="flex-1">
          <Download className="size-4" />
          Export
        </Button>
      </div>
    </Card>
  );
}

function ImpactStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "danger" | "warn" | "accent";
}) {
  const color = {
    danger: "text-danger",
    warn: "text-warn",
    accent: "text-accent",
  }[tone];
  return (
    <div className="rounded-[10px] border border-line bg-elevated/40 p-3">
      <p className="caption text-fg-faint">{label}</p>
      <p className={`font-data mt-1.5 text-xl font-medium tabular-nums ${color}`}>
        {value}
      </p>
    </div>
  );
}
