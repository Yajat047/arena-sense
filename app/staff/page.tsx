"use client";

import { useMemo, useState } from "react";
import { IncidentCard } from "@/components/incident-card";
import { PillTabs } from "@/components/ui/pill-tabs";
import { LiveDot } from "@/components/live-dot";
import { incidents, type IncidentCategory } from "@/lib/mock-data";
import { useActions } from "@/lib/use-actions";
import { Database } from "lucide-react";

const filters: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  { value: "medical", label: "Medical" },
  { value: "security", label: "Security" },
  { value: "facilities", label: "Facilities" },
  { value: "crowd", label: "Crowd" },
];

export default function StaffFeed() {
  const [filter, setFilter] = useState("all");
  const { statuses, setStatus, persisted } = useActions("incident");

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: incidents.length };
    for (const i of incidents) c[i.category] = (c[i.category] ?? 0) + 1;
    return c;
  }, []);

  const shown =
    filter === "all"
      ? incidents
      : incidents.filter((i) => i.category === (filter as IncidentCategory));

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-fg">
            Incident Feed
          </h1>
          <p className="text-[13px] text-fg-muted">
            Real-time · AI-categorized · newest first
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <LiveDot label="Live feed" />
          {persisted && (
            <span className="inline-flex items-center gap-1 text-[10px] text-fg-faint">
              <Database className="size-3" />
              Synced to Atlas
            </span>
          )}
        </div>
      </div>

      <PillTabs
        tabs={filters.map((f) => ({
          ...f,
          count: counts[f.value] ?? 0,
        }))}
        value={filter}
        onValueChange={setFilter}
      />

      <div className="grid gap-3 lg:grid-cols-2 lg:items-start lg:gap-4">
        {shown.map((inc, i) => (
          <IncidentCard
            key={inc.id}
            incident={inc}
            defaultExpanded={i === 0 && filter === "all"}
            status={statuses[inc.id]}
            onAction={setStatus}
          />
        ))}
        {shown.length === 0 && (
          <p className="py-12 text-center text-[13px] text-fg-muted">
            No incidents in this category.
          </p>
        )}
      </div>
    </div>
  );
}
