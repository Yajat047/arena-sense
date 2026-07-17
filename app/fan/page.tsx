"use client";

import Link from "next/link";
import {
  Compass,
  Accessibility,
  Bus,
  Languages,
  ArrowRight,
  MapPin,
  Clock,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Reveal } from "@/components/reveal";
import { DensityStrip } from "@/components/density-strip";
import { LanguageModal } from "@/components/language-modal";
import { LiveDot } from "@/components/live-dot";
import { matchData } from "@/lib/mock-data";
import { useSim } from "@/lib/use-sim";

const STRIP_ZONES = ["N", "E", "S", "W"] as const;

const quickActions = [
  { href: "/fan/navigate", icon: Compass, label: "Navigate", sub: "Ask PulseGuide" },
  { href: "/fan/accessibility", icon: Accessibility, label: "Accessibility", sub: "Accessible routes" },
  { href: "/fan/transport", icon: Bus, label: "Transport", sub: "Green travel" },
  { href: null, icon: Languages, label: "Translate", sub: "12 languages" },
];

export default function FanHome() {
  const sim = useSim();
  const strip = STRIP_ZONES.map((id) => {
    const z = sim.zones.find((zz) => zz.id === id)!;
    return {
      label: z.name.replace(" Stand", ""),
      value: z.value,
      density: z.density,
    };
  });

  return (
    <Reveal className="grid gap-4 pb-4 lg:grid-cols-5 lg:gap-5">
      {/* Match hero */}
      <Card className="as-reveal order-1 overflow-hidden border-l-2 border-l-gold p-0 lg:col-span-3">
        <div className="flex items-center justify-between px-5 pt-4">
          <span className="caption text-gold">{matchData.stage} · Today</span>
          <LiveDot label="Live" />
        </div>
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <TeamBlock flag={matchData.home.flag} name={matchData.home.name} />
          <div className="flex flex-col items-center">
            <span className="font-data text-2xl font-semibold text-fg">
              {matchData.kickoff}
            </span>
            <span className="caption mt-0.5 text-fg-faint">Kickoff</span>
          </div>
          <TeamBlock flag={matchData.away.flag} name={matchData.away.name} align="right" />
        </div>
        <div className="flex items-center gap-4 border-t border-line px-5 py-3 text-[12px] text-fg-muted">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-3.5" />
            {matchData.venue}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" />
            Gates open 18:00
          </span>
        </div>
      </Card>

      {/* Quick actions */}
      <div className="as-reveal order-2 grid grid-cols-2 gap-3 lg:order-3 lg:col-span-5 lg:grid-cols-4">
        {quickActions.map((a) => {
          const Icon = a.icon;
          const inner = (
            <Card className="flex h-full flex-col justify-between gap-4 p-4 transition-colors hover:border-line-strong hover:bg-elevated">
              <span className="grid size-9 place-items-center rounded-[10px] border border-line bg-canvas">
                <Icon className="size-[18px] text-accent" />
              </span>
              <div>
                <p className="text-sm font-semibold text-fg">{a.label}</p>
                <p className="text-[12px] text-fg-muted">{a.sub}</p>
              </div>
            </Card>
          );
          return a.href ? (
            <Link key={a.label} href={a.href}>
              {inner}
            </Link>
          ) : (
            <LanguageModal key={a.label}>
              <button className="text-left">{inner}</button>
            </LanguageModal>
          );
        })}
      </div>

      {/* Crowd density strip */}
      <Card className="as-reveal order-3 p-5 lg:order-2 lg:col-span-2 lg:flex lg:flex-col lg:justify-center">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="caption text-fg-faint">Crowd Density</p>
            <p className="text-sm font-semibold text-fg">
              {sim.live ? `Live · ${sim.phase}` : "By stand"}
            </p>
          </div>
          <Link
            href="/fan/heatmap"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-accent"
          >
            View Map
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <DensityStrip items={strip} />
      </Card>
    </Reveal>
  );
}

function TeamBlock({
  flag,
  name,
  align = "left",
}: {
  flag: string;
  name: string;
  align?: "left" | "right";
}) {
  return (
    <div
      className={`flex flex-1 flex-col gap-1.5 ${
        align === "right" ? "items-end text-right" : "items-start"
      }`}
    >
      <span className="text-3xl leading-none">{flag}</span>
      <span className="font-display text-sm font-semibold text-fg">{name}</span>
    </div>
  );
}
