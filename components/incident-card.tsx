"use client";

import { useState } from "react";
import { ChevronDown, MapPin, Check, ArrowUp, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CategoryPill, PriorityPill } from "@/components/priority-pill";
import { AiTag } from "@/components/section-header";
import { cn } from "@/lib/utils";
import type { Incident } from "@/lib/mock-data";

interface IncidentCardProps {
  incident: Incident;
  defaultExpanded?: boolean;
  /** Persisted status: "ack" | "escalated" (from useActions). */
  status?: string;
  onAction?: (id: string, status: "ack" | "escalated") => void;
}

/** Incident feed card with AI summary, expandable actions, working ack/escalate. */
export function IncidentCard({
  incident,
  defaultExpanded = false,
  status,
  onAction,
}: IncidentCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const hasActions = !!incident.actions?.length;
  const resolved = status === "ack" || status === "escalated";

  return (
    <Card className={cn("as-reveal overflow-hidden p-0", resolved && "opacity-75")}>
      <button
        type="button"
        onClick={() => hasActions && setExpanded((e) => !e)}
        className={cn(
          "flex w-full items-start gap-3 p-4 text-left",
          hasActions && "cursor-pointer"
        )}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryPill category={incident.category} />
            <PriorityPill priority={incident.priority} />
            {status === "ack" && (
              <Badge tone="accent">
                <CheckCircle2 className="size-3" />
                Acknowledged
              </Badge>
            )}
            {status === "escalated" && (
              <Badge tone="danger">
                <ArrowUp className="size-3" />
                Escalated
              </Badge>
            )}
          </div>
          <p className="mt-2 text-[14px] font-medium text-fg">
            {incident.title}
          </p>
          <div className="mt-1.5 flex items-center gap-3 text-[12px] text-fg-faint">
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3" />
              {incident.zone}
            </span>
            <span className="font-data">{incident.time}</span>
            <span className="font-data text-fg-faint">{incident.id}</span>
          </div>
        </div>
        {hasActions && (
          <ChevronDown
            className={cn(
              "mt-1 size-4 shrink-0 text-fg-faint transition-transform",
              expanded && "rotate-180"
            )}
          />
        )}
      </button>

      <div className="border-t border-line px-4 py-3">
        <div className="mb-2 flex items-center gap-2">
          <AiTag />
          <span className="caption text-fg-faint">Summary</span>
        </div>
        <p className="text-[13px] leading-relaxed text-fg-muted">
          {incident.summary}
        </p>
      </div>

      {expanded && hasActions && (
        <div className="border-t border-line bg-surface/40 px-4 py-4">
          <p className="caption mb-2.5 text-fg-faint">Suggested Actions</p>
          <ol className="space-y-2">
            {incident.actions!.map((a, i) => (
              <li key={i} className="flex gap-2.5 text-[13px] text-fg">
                <span className="font-data mt-px text-[11px] text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-fg-muted">{a}</span>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex gap-2">
            <Button
              size="sm"
              className="flex-1"
              disabled={resolved}
              onClick={() => onAction?.(incident.id, "ack")}
            >
              <Check className="size-4" />
              {status === "ack" ? "Acknowledged" : "Acknowledge"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1"
              disabled={resolved}
              onClick={() => onAction?.(incident.id, "escalated")}
            >
              <ArrowUp className="size-4" />
              {status === "escalated" ? "Escalated" : "Escalate"}
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
