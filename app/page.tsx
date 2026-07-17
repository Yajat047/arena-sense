import Link from "next/link";
import { Compass, BarChart3, Users, Shield, ArrowRight } from "lucide-react";
import { Logo } from "@/components/logo";
import { Reveal } from "@/components/reveal";
import { LiveDot } from "@/components/live-dot";
import { matchData } from "@/lib/mock-data";

const roles = [
  {
    href: "/fan",
    icon: Compass,
    title: "Fan",
    desc: "Navigate, avoid crowds, translate, and travel green — all in one place.",
    tone: "info" as const,
  },
  {
    href: "/organizer",
    icon: BarChart3,
    title: "Organizer",
    desc: "Command center with live crowd, incidents, staffing, and scenario simulation.",
    tone: "gold" as const,
  },
  {
    href: "/volunteer",
    icon: Users,
    title: "Volunteer",
    desc: "AI-prioritized task queue, demand hotspots, and one-tap reporting.",
    tone: "accent" as const,
  },
  {
    href: "/staff",
    icon: Shield,
    title: "Venue Staff",
    desc: "Real-time incident feed, auto-categorized with AI-suggested actions.",
    tone: "warn" as const,
  },
];

const toneRing = {
  info: "text-info",
  gold: "text-gold",
  accent: "text-accent",
  warn: "text-warn",
} as const;

export default function LandingPage() {
  return (
    <div className="bg-dotgrid flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-[1280px] items-center justify-between px-6 py-6">
        <Logo />
        <span className="hidden items-center gap-2 rounded-full border border-line px-3 py-1.5 sm:flex">
          <LiveDot />
          <span className="caption text-fg-muted">System Nominal</span>
        </span>
      </header>

      <Reveal
        as="main"
        className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center px-6 py-12 text-center"
      >
        <span className="as-reveal caption mb-6 inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/[0.08] px-3 py-1.5 text-gold">
          <span className="size-1.5 rounded-full bg-gold" />
          FIFA World Cup 2026
        </span>

        <h1 className="as-reveal max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-fg sm:text-6xl">
          Stadium intelligence for
          <br className="hidden sm:block" /> every role, in real time.
        </h1>
        <span className="as-reveal mx-auto mt-3 block h-1 w-24 rounded-full bg-gold" />

        <p className="as-reveal mt-6 max-w-xl text-base leading-relaxed text-fg-muted">
          ArenaSense unifies fans, organizers, volunteers, and venue staff on
          one GenAI platform — cutting congestion, breaking language barriers,
          and giving everyone a live view of what&apos;s happening.
        </p>

        <div className="as-reveal mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-data text-sm text-fg-muted">
          <span className="text-fg">
            {matchData.home.flag} {matchData.home.name}
          </span>
          <span className="text-fg-faint">vs</span>
          <span className="text-fg">
            {matchData.away.name} {matchData.away.flag}
          </span>
          <span className="text-fg-faint">·</span>
          <span>{matchData.venue}</span>
        </div>

        <div className="mt-12 grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <Link
                key={role.href}
                href={role.href}
                className="as-reveal group flex flex-col rounded-[12px] border border-line bg-surface p-6 text-left shadow-[0_4px_24px_rgba(0,0,0,0.3)] transition-colors hover:border-line-strong hover:bg-elevated"
              >
                <span className="mb-5 grid size-11 place-items-center rounded-[10px] border border-line bg-canvas">
                  <Icon className={`size-5 ${toneRing[role.tone]}`} />
                </span>
                <h3 className="font-display text-lg font-semibold text-fg">
                  {role.title}
                </h3>
                <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-fg-muted">
                  {role.desc}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent">
                  Enter
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </Reveal>

      <footer className="mx-auto w-full max-w-[1280px] px-6 py-8">
        <p className="caption text-center text-fg-faint">
          ArenaSense · Concept demo · Simulated AI &amp; live data
        </p>
      </footer>
    </div>
  );
}
