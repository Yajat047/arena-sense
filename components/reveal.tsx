"use client";

import { useReveal } from "@/lib/anim";
import { cn } from "@/lib/utils";

/**
 * Wraps content and reveals `.as-reveal` children with a GSAP stagger on mount.
 * If no `.as-reveal` children exist, the wrapper itself fades up.
 */
export function Reveal({
  children,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "main" | "section";
}) {
  const scope = useReveal<HTMLDivElement>();
  return (
    <Tag ref={scope as React.Ref<HTMLDivElement>} className={cn(className)}>
      {children}
    </Tag>
  );
}
