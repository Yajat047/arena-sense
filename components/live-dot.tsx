"use client";

import { usePulse } from "@/lib/anim";
import { cn } from "@/lib/utils";

const toneMap = {
  accent: "bg-accent",
  warn: "bg-warn",
  danger: "bg-danger",
  info: "bg-info",
} as const;

interface LiveDotProps {
  tone?: keyof typeof toneMap;
  label?: string;
  className?: string;
}

/** Pulsing live indicator dot with optional label. */
export function LiveDot({ tone = "accent", label, className }: LiveDotProps) {
  const ref = usePulse<HTMLSpanElement>();
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className={cn("size-2 rounded-full", toneMap[tone])} ref={ref} />
      {label && (
        <span className="caption text-fg-muted">{label}</span>
      )}
    </span>
  );
}
