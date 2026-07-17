"use client";

import { useEffect, useRef, useState } from "react";
import {
  crowdDensity,
  kpiData,
  shuttleStatus,
  type Zone,
  type Density,
} from "@/lib/mock-data";

// ── payload types (mirror sim/server.py) ───────────────────────────────
export interface SimShuttle {
  id: string;
  name: string;
  occupancy: number;
  nextSeconds: number;
}

export interface SimKpis {
  attendance: number;
  waitMin: number;
  incidents: number;
  gatesOpen: number;
  gatesTotal: number;
}

interface SimZonePayload {
  id: string;
  name: string;
  value: number;
  density: Density;
  slope: number;
}

interface SimStatePayload {
  ok: boolean;
  phase: string;
  updatedAt: number;
  zones: SimZonePayload[];
  history: Record<string, number[]>;
  kpis: SimKpis;
  shuttles: SimShuttle[];
}

export interface LiveZone extends Zone {
  slope: number;
}

export interface SimState {
  /** true when the Python sim is reachable; false = static fallback */
  live: boolean;
  phase: string;
  zones: LiveZone[];
  history: Record<string, number[]>;
  kpis: SimKpis;
  shuttles: SimShuttle[];
  updatedAt: number | null;
}

// ── recommendation templates keyed by density ──────────────────────────
function recommend(z: SimZonePayload): string {
  if (z.density === "high")
    return `${z.name} is heavily congested (${z.value}%). Reroute via the quietest adjacent concourse; stewards notified.`;
  if (z.density === "moderate")
    return `${z.name} is filling up (${z.value}%). Fine to pass through, but allow an extra minute near portals.`;
  return `${z.name} is clear (${z.value}%). Fastest entry, restrooms and concessions right now.`;
}

function trendText(z: SimZonePayload): string {
  const perMin = z.slope * 30; // slope is %/tick at 2s ticks
  if (perMin > 1.5) return `Rising ~${perMin.toFixed(0)}%/min — expect congestion to build.`;
  if (perMin < -1.5) return `Falling ~${Math.abs(perMin).toFixed(0)}%/min — pressure easing.`;
  return "Stable — no significant change projected.";
}

const STATIC_META = Object.fromEntries(crowdDensity.map((z) => [z.id, z]));

function fallbackState(): SimState {
  return {
    live: false,
    phase: "offline",
    zones: crowdDensity.map((z) => ({ ...z, slope: 0 })),
    history: Object.fromEntries(
      crowdDensity.map((z) => [z.id, [z.value, z.value]])
    ),
    kpis: {
      attendance: kpiData[0].value,
      waitMin: kpiData[1].value,
      incidents: kpiData[2].value,
      gatesOpen: 14,
      gatesTotal: 16,
    },
    shuttles: shuttleStatus.map((s) => ({
      id: s.id,
      name: s.name,
      occupancy: s.occupancy,
      nextSeconds: 180,
    })),
    updatedAt: null,
  };
}

/**
 * Poll the crowd simulation. Returns live data when sim/server.py is up,
 * otherwise a static fallback (so the demo never breaks).
 */
export function useSim(pollMs = 2000): SimState {
  const [state, setState] = useState<SimState>(fallbackState);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      try {
        const res = await fetch("/api/sim/state", { cache: "no-store" });
        if (!res.ok) throw new Error("offline");
        const data: SimStatePayload = await res.json();
        if (!data.ok) throw new Error("offline");
        if (!mounted.current) return;
        setState({
          live: true,
          phase: data.phase,
          zones: data.zones.map((z) => ({
            ...(STATIC_META[z.id] ?? { gridArea: z.id.toLowerCase() }),
            id: z.id,
            name: z.name,
            value: z.value,
            density: z.density,
            slope: z.slope,
            recommendation: recommend(z),
            trend: trendText(z),
          })) as LiveZone[],
          history: data.history,
          kpis: data.kpis,
          shuttles: data.shuttles,
          updatedAt: data.updatedAt,
        });
      } catch {
        if (!mounted.current) return;
        setState((s) => (s.live ? fallbackState() : s));
      } finally {
        if (mounted.current) timer = setTimeout(poll, pollMs);
      }
    }

    poll();
    return () => {
      mounted.current = false;
      clearTimeout(timer);
    };
  }, [pollMs]);

  return state;
}
