import Link from "next/link";
import { Bell, ChevronLeft } from "lucide-react";
import { Logo } from "@/components/logo";
import { LiveDot } from "@/components/live-dot";
import { cn } from "@/lib/utils";

interface ControlBarProps {
  role: string;
  roleTone?: "gold" | "info" | "warn" | "accent";
  right?: React.ReactNode;
  backHref?: string;
}

const roleToneClass = {
  gold: "border-gold/30 bg-gold/12 text-gold",
  info: "border-info/30 bg-info/12 text-info",
  warn: "border-warn/30 bg-warn/12 text-warn",
  accent: "border-accent/30 bg-accent/12 text-accent",
} as const;

/** Top bar for control-room roles (organizer, volunteer, staff). */
export function ControlBar({
  role,
  roleTone = "gold",
  right,
  backHref = "/",
}: ControlBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            className="flex size-8 items-center justify-center rounded-lg text-fg-faint transition-colors hover:bg-elevated hover:text-fg"
            aria-label="Back to roles"
          >
            <ChevronLeft className="size-[18px]" />
          </Link>
          <Logo size="sm" href={backHref} />
          <span
            className={cn(
              "hidden rounded-full border px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.08em] sm:inline",
              roleToneClass[roleTone]
            )}
          >
            {role}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-line px-3 py-1.5 md:flex">
            <LiveDot />
            <span className="caption text-fg-muted">Live</span>
          </span>
          {right}
          <button
            className="relative flex size-9 items-center justify-center rounded-[10px] text-fg-muted transition-colors hover:bg-elevated hover:text-fg"
            aria-label="Notifications"
          >
            <Bell className="size-[18px]" />
            <span className="absolute right-2 top-2 size-1.5 rounded-full bg-danger" />
          </button>
        </div>
      </div>
    </header>
  );
}
