"use client";

import { cn } from "@/lib/utils";

export interface PillTab {
  value: string;
  label: string;
  count?: number;
}

interface PillTabsProps {
  tabs: PillTab[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
  size?: "sm" | "md";
}

/** Horizontal filter pills. Active pill = accent tint. Scrolls on overflow. */
export function PillTabs({
  tabs,
  value,
  onValueChange,
  className,
  size = "md",
}: PillTabsProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 overflow-x-auto pb-0.5",
        className
      )}
    >
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onValueChange(tab.value)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border font-medium transition-colors",
              size === "md" ? "h-8 px-3.5 text-[13px]" : "h-7 px-3 text-xs",
              active
                ? "border-accent/40 bg-accent/12 text-accent"
                : "border-line text-fg-muted hover:border-line-strong hover:text-fg"
            )}
          >
            {tab.label}
            {typeof tab.count === "number" && (
              <span
                className={cn(
                  "font-data text-[11px]",
                  active ? "text-accent" : "text-fg-faint"
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
