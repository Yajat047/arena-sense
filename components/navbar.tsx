"use client";

import Link from "next/link";
import { Bell, Globe, ChevronLeft } from "lucide-react";
import { Logo } from "@/components/logo";
import { Countdown } from "@/components/countdown";
import { LanguageModal } from "@/components/language-modal";
import { matchData } from "@/lib/mock-data";

/** Fan-facing top navbar: back, logo, kickoff countdown, role pill, language + bell. */
export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="flex size-8 items-center justify-center rounded-lg text-fg-faint transition-colors hover:bg-elevated hover:text-fg"
            aria-label="Back to role selection"
          >
            <ChevronLeft className="size-[18px]" />
          </Link>
          <Logo size="sm" href="/fan" />
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-full border border-line px-3 py-1.5 sm:flex">
            <span className="caption text-fg-faint">Kickoff</span>
            <Countdown offsetSeconds={matchData.kickoffOffsetSeconds} compact />
          </div>

          <span className="rounded-full border border-info/30 bg-info/12 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.08em] text-info">
            Fan
          </span>

          <LanguageModal>
            <button
              className="flex size-9 items-center justify-center rounded-[10px] text-fg-muted transition-colors hover:bg-elevated hover:text-fg"
              aria-label="Language"
            >
              <Globe className="size-[18px]" />
            </button>
          </LanguageModal>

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
