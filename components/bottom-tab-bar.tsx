"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Map, Bus, User } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/fan", label: "Home", icon: Home },
  { href: "/fan/navigate", label: "Navigate", icon: Compass },
  { href: "/fan/heatmap", label: "Heatmap", icon: Map },
  { href: "/fan/transport", label: "Transport", icon: Bus },
  { href: "/fan/accessibility", label: "Access", icon: User },
];

/** Mobile bottom navigation for fan views. Active tab gets accent dot + color. */
export function BottomTabBar() {
  const pathname = usePathname();

  return (
    <nav className="sticky bottom-0 z-40 border-t border-line bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-2xl items-stretch justify-around px-2">
        {tabs.map((tab) => {
          const active =
            tab.href === "/fan"
              ? pathname === "/fan"
              : pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "relative flex flex-1 flex-col items-center gap-1 py-2.5 transition-colors",
                active ? "text-accent" : "text-fg-faint hover:text-fg-muted"
              )}
            >
              <Icon className="size-[19px]" />
              <span className="text-[10px] font-medium">{tab.label}</span>
              {active && (
                <span className="absolute top-0 size-1 rounded-full bg-accent" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
