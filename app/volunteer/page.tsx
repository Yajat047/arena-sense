"use client";

import { useEffect, useState } from "react";
import {
  MapPin,
  Check,
  X,
  Plus,
  Navigation,
  Clock,
  Database,
  CheckCircle2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PriorityPill } from "@/components/priority-pill";
import { AiTag } from "@/components/section-header";
import { LiveDot } from "@/components/live-dot";
import { activeTask, tasks, type Task } from "@/lib/mock-data";
import { useActions } from "@/lib/use-actions";

const ALL_TASKS: Task[] = [activeTask, ...tasks];

function fmtClock(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((n) => n.toString().padStart(2, "0")).join(":");
}

export default function VolunteerConsole() {
  const { statuses, setStatus, persisted } = useActions("task");
  const [elapsed, setElapsed] = useState(0);

  const statusOf = (t: Task) =>
    statuses[t.id] ?? (t.id === activeTask.id ? "active" : "queued");

  const active = ALL_TASKS.find((t) => statusOf(t) === "active") ?? null;
  const queue = ALL_TASKS.filter((t) => statusOf(t) === "queued");
  const completed = ALL_TASKS.filter((t) => statusOf(t) === "completed").length;

  // Task timer — the seeded demo task starts mid-shift, new tasks from zero.
  useEffect(() => {
    setElapsed(active?.id === activeTask.id ? 12 * 60 + 34 : 0);
  }, [active?.id]);

  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [active]);

  return (
    <div className="space-y-5 pb-24">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-fg">
            Task Console
          </h1>
          <p className="text-[13px] text-fg-muted">
            Volunteer V-118 · Sector North-East
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <LiveDot label="On shift" />
          <span className="inline-flex items-center gap-1 text-[10px] text-fg-faint">
            {persisted && <Database className="size-3" />}
            <span className="font-data">{completed}</span> completed
          </span>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <div className="space-y-5">
          {/* Active task */}
          {active ? (
            <Card className="border-l-2 border-l-accent p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <PriorityPill priority={active.priority} />
                  <span className="caption text-accent">Active</span>
                </div>
                <span className="font-data text-lg font-medium tabular-nums text-fg">
                  {fmtClock(elapsed)}
                </span>
              </div>
              <p className="mt-3 text-sm font-semibold text-fg">
                {active.type}
              </p>
              <p className="mt-1 text-[13px] text-fg-muted">{active.detail}</p>
              <div className="mt-3 flex items-center gap-3 text-[12px] text-fg-faint">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  {active.location}
                </span>
                <span className="font-data">{active.distance}</span>
              </div>
              <div className="mt-4 flex gap-2">
                <Button
                  className="flex-1"
                  onClick={() => setStatus(active.id, "completed")}
                >
                  <Check className="size-4" />
                  Complete
                </Button>
                <Button variant="outline">
                  <Navigation className="size-4" />
                  Route
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="flex flex-col items-center p-8 text-center">
              <span className="grid size-11 place-items-center rounded-full bg-accent/12">
                <CheckCircle2 className="size-5 text-accent" />
              </span>
              <p className="mt-3 text-sm font-semibold text-fg">
                No active task
              </p>
              <p className="mt-1 text-[13px] text-fg-muted">
                Accept a task from the queue to start the clock.
              </p>
            </Card>
          )}

          {/* Position map */}
          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="caption text-fg-faint">
                Your Position &amp; Hotspots
              </span>
              <LiveDot label="Live" />
            </div>
            <PositionMap />
          </Card>
        </div>

        {/* Task queue */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <AiTag />
            <span className="caption text-fg-faint">
              Task Queue · Priority Sorted
            </span>
          </div>
          <div className="space-y-3">
            {queue.map((task) => (
              <Card key={task.id} className="p-4">
                <div className="flex items-center justify-between">
                  <PriorityPill priority={task.priority} />
                  <span className="font-data text-[11px] text-fg-faint">
                    {task.id}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-semibold text-fg">
                  {task.type}
                </p>
                <p className="mt-1 text-[13px] text-fg-muted">{task.detail}</p>
                <div className="mt-2 flex items-center gap-3 text-[12px] text-fg-faint">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" />
                    {task.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" />
                    <span className="font-data">{task.eta}</span>
                  </span>
                  <span className="font-data">{task.distance}</span>
                </div>
                <div className="mt-3.5 flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1"
                    disabled={!!active}
                    title={active ? "Complete the current task first" : undefined}
                    onClick={() => setStatus(task.id, "active")}
                  >
                    <Check className="size-4" />
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="flex-1"
                    onClick={() => setStatus(task.id, "declined")}
                  >
                    <X className="size-4" />
                    Decline
                  </Button>
                </div>
              </Card>
            ))}
            {queue.length === 0 && (
              <Card className="p-8 text-center">
                <p className="text-sm font-medium text-fg">Queue clear</p>
                <p className="mt-1 text-[13px] text-fg-muted">
                  No pending tasks. New assignments appear here automatically.
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Quick report FAB */}
      <button
        className="fixed bottom-6 right-6 z-30 flex size-[52px] items-center justify-center rounded-full bg-accent text-canvas shadow-[0_8px_24px_rgba(0,0,0,0.4)] transition-transform hover:scale-105"
        aria-label="Quick report"
      >
        <Plus className="size-6" />
      </button>
    </div>
  );
}

function PositionMap() {
  return (
    <div className="relative overflow-hidden rounded-[10px] border border-line bg-canvas">
      <svg viewBox="0 0 300 150" className="h-40 w-full">
        <defs>
          <pattern id="vgrid" width="25" height="25" patternUnits="userSpaceOnUse">
            <path
              d="M25 0H0V25"
              fill="none"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="300" height="150" fill="url(#vgrid)" />
        <rect
          x="105"
          y="45"
          width="90"
          height="60"
          rx="4"
          fill="none"
          stroke="rgba(0,229,160,0.2)"
        />
        <circle cx="230" cy="40" r="14" fill="rgba(255,77,94,0.15)" />
        <circle cx="230" cy="40" r="5" fill="#FF4D5E" />
        <circle cx="70" cy="110" r="12" fill="rgba(255,176,32,0.15)" />
        <circle cx="70" cy="110" r="4.5" fill="#FFB020" />
        <circle cx="150" cy="120" r="9" fill="rgba(0,229,160,0.2)" />
        <circle cx="150" cy="120" r="4" fill="#00E5A0" />
      </svg>
      <div className="absolute bottom-2 left-3 flex items-center gap-3 text-[10px] text-fg-muted">
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-full bg-accent" /> You
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-full bg-danger" /> High demand
        </span>
      </div>
    </div>
  );
}
