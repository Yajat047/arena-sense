import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "accent" | "info" | "warn" | "danger" | "gold";

const toneBg: Record<Tone, string> = {
  accent: "bg-accent",
  info: "bg-info",
  warn: "bg-warn",
  danger: "bg-danger",
  gold: "bg-gold",
};

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0-100
  tone?: Tone;
  trackClassName?: string;
}

/** Flat horizontal meter. */
export function Progress({
  value,
  tone = "accent",
  className,
  trackClassName,
  ...props
}: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-full bg-fg/[0.06]",
        trackClassName,
        className
      )}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      {...props}
    >
      <div
        className={cn("h-full rounded-full transition-[width]", toneBg[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
