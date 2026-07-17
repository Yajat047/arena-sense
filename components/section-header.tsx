import { cn } from "@/lib/utils";

/** Small uppercase eyebrow + title used across dashboard sections. */
export function SectionHeader({
  title,
  eyebrow,
  action,
  className,
}: {
  title: string;
  eyebrow?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-4 flex items-end justify-between gap-3", className)}>
      <div>
        {eyebrow && (
          <p className="caption mb-1 text-fg-faint">{eyebrow}</p>
        )}
        <h2 className="font-display text-lg font-semibold tracking-tight text-fg">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

/** Small "AI generated" marker for simulated GenAI content blocks. */
export function AiTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/[0.08] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-accent",
        className
      )}
    >
      <svg viewBox="0 0 12 12" className="size-2.5" fill="currentColor">
        <path d="M6 0l1.3 3.2L10.5 4.5 7.3 5.8 6 9 4.7 5.8 1.5 4.5l3.2-1.3z" />
      </svg>
      AI Generated
    </span>
  );
}
