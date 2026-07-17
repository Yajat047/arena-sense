import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Pill badge — 999px radius, 11px uppercase, tracking 0.08em, bg at 12% of status color. */
const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium uppercase leading-none tracking-[0.08em]",
  {
    variants: {
      tone: {
        accent: "bg-accent/12 text-accent",
        info: "bg-info/12 text-info",
        warn: "bg-warn/12 text-warn",
        danger: "bg-danger/12 text-danger",
        gold: "bg-gold/12 text-gold",
        neutral: "bg-fg/[0.06] text-fg-muted",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, tone, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone, className }))} {...props} />
  );
}

export { Badge, badgeVariants };
