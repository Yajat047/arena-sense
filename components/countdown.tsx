"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

interface CountdownProps {
  /** Seconds remaining until kickoff (resolved on client to avoid hydration drift). */
  offsetSeconds: number;
  className?: string;
  compact?: boolean;
}

/** Kickoff countdown — HH:MM:SS in mono. */
export function Countdown({ offsetSeconds, className, compact }: CountdownProps) {
  const [remaining, setRemaining] = useState(offsetSeconds);

  useEffect(() => {
    const t = setInterval(() => {
      setRemaining((r) => (r > 0 ? r - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const h = Math.floor(remaining / 3600);
  const m = Math.floor((remaining % 3600) / 60);
  const s = remaining % 60;

  return (
    <span
      className={cn(
        "font-data tabular-nums text-accent",
        compact ? "text-[13px]" : "text-sm",
        className
      )}
    >
      {pad(h)}:{pad(m)}:{pad(s)}
    </span>
  );
}
