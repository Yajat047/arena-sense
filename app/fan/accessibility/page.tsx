"use client";

import { useEffect, useState } from "react";
import {
  Accessibility as WheelchairIcon,
  Eye,
  Ear,
  Waves,
  MapPin,
  Volume2,
  Sun,
  UserCheck,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PillTabs } from "@/components/ui/pill-tabs";
import { AiTag } from "@/components/section-header";
import {
  accessibilitySteps,
  accessRouteSummary,
  sensoryZones,
} from "@/lib/mock-data";

const modes = [
  { value: "wheelchair", label: "Wheelchair", icon: WheelchairIcon },
  { value: "visual", label: "Visual", icon: Eye },
  { value: "hearing", label: "Hearing", icon: Ear },
  { value: "sensory", label: "Sensory", icon: Waves },
];

function fmtTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
}

export default function AccessibilityPage() {
  const [mode, setMode] = useState("wheelchair");
  const [requested, setRequested] = useState(false);
  const [eta, setEta] = useState(accessRouteSummary.volunteerEtaSeconds);

  useEffect(() => {
    if (!requested) return;
    const t = setInterval(() => setEta((e) => (e > 0 ? e - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [requested]);

  return (
    <div className="space-y-4 pb-4">
      <div>
        <h1 className="font-display text-xl font-bold tracking-tight text-fg">
          Accessibility Assistant
        </h1>
        <p className="text-[13px] text-fg-muted">
          AI-planned accessible routes and quiet spaces
        </p>
      </div>

      <PillTabs
        tabs={modes.map((m) => ({ value: m.value, label: m.label }))}
        value={mode}
        onValueChange={setMode}
      />

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start lg:gap-5">
      {/* Route */}
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AiTag />
            <span className="caption text-fg-faint">Accessible Route</span>
          </div>
          <span className="font-data text-[12px] text-fg-muted">
            {accessRouteSummary.distance} · {accessRouteSummary.duration}
          </span>
        </div>

        <p className="mb-4 text-sm text-fg">
          Step-free route to{" "}
          <span className="font-semibold text-accent">
            {accessRouteSummary.destination}
          </span>
        </p>

        <ol className="space-y-2">
          {accessibilitySteps.map((step) => (
            <li
              key={step.n}
              className="flex gap-3 rounded-[10px] border border-line bg-elevated/40 p-3"
            >
              <span className="font-data grid size-6 shrink-0 place-items-center rounded-full border border-accent/30 bg-accent/10 text-[12px] font-medium text-accent">
                {step.n}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-fg">{step.title}</p>
                <p className="mt-0.5 text-[12px] text-fg-muted">
                  {step.detail}
                </p>
                <span className="font-data mt-1 inline-flex items-center gap-1 text-[11px] text-fg-faint">
                  <MapPin className="size-3" />
                  {step.meta}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <div className="space-y-4">
      {/* Request volunteer */}
      <Card className="p-5">
        {!requested ? (
          <>
            <p className="text-sm font-semibold text-fg">
              Need a hand getting there?
            </p>
            <p className="mt-1 text-[13px] text-fg-muted">
              Request a trained volunteer to meet and assist you.
            </p>
            <Button className="mt-4 w-full" onClick={() => setRequested(true)}>
              <UserCheck className="size-4" />
              Request Volunteer Help
            </Button>
          </>
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <p className="caption text-accent">Volunteer En Route</p>
              <p className="mt-1 text-sm text-fg">
                {eta > 0 ? "Arriving in" : "Arriving now"}
              </p>
            </div>
            <span className="font-data text-3xl font-medium tabular-nums text-accent">
              {fmtTime(eta)}
            </span>
          </div>
        )}
      </Card>

      {/* Sensory zones */}
      <div>
        <p className="caption mb-3 text-fg-faint">Sensory-Friendly Zones</p>
        <div className="space-y-3">
          {sensoryZones.map((z) => (
            <Card key={z.id} className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-fg">{z.name}</p>
                  <p className="text-[12px] text-fg-muted">{z.location}</p>
                </div>
                <span className="rounded-full bg-accent/12 px-2.5 py-1 text-[11px] font-medium text-accent">
                  {z.status}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-4">
                <Meter icon={Volume2} label="Noise" value={z.noise} />
                <Meter icon={Sun} label="Light" value={z.light} />
              </div>
            </Card>
          ))}
        </div>
      </div>
      </div>
      </div>
    </div>
  );
}

function Meter({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Volume2;
  label: string;
  value: number;
}) {
  const tone = value >= 60 ? "warn" : value >= 35 ? "info" : "accent";
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[12px] text-fg-muted">
          <Icon className="size-3.5" />
          {label}
        </span>
        <span className="font-data text-[12px] text-fg-muted tabular-nums">
          {value}%
        </span>
      </div>
      <Progress value={value} tone={tone} />
    </div>
  );
}
