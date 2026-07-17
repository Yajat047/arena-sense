"use client";

import { useMemo, useState } from "react";
import { Search, Mic, Camera, Send, Languages as LangIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { languages, quickPhrases } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

/** Multilingual assistant — flag grid, search, live translation chat, quick phrases. */
export function LanguageModal({
  children,
}: {
  children: React.ReactNode;
}) {
  const [active, setActive] = useState("es");
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () =>
      languages.filter((l) =>
        l.name.toLowerCase().includes(query.toLowerCase())
      ),
    [query]
  );

  const activeLang = languages.find((l) => l.code === active);

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md overflow-hidden p-0">
        <div className="flex items-center gap-2.5 border-b border-line p-5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-accent/12 text-accent">
            <LangIcon className="size-4" />
          </span>
          <div>
            <p className="font-display text-[15px] font-semibold leading-tight">
              Multilingual Assistant
            </p>
            <p className="text-[12px] text-fg-muted">
              Translating to {activeLang?.name}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="px-5 pt-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-faint" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search language…"
              className="h-9 w-full rounded-[10px] border border-line bg-elevated pl-9 pr-3 text-sm text-fg placeholder:text-fg-faint outline-none focus:border-accent/60"
            />
          </div>
        </div>

        {/* Language grid */}
        <div className="grid max-h-[124px] grid-cols-3 gap-1.5 overflow-y-auto px-5 pt-3">
          {filtered.map((l) => {
            const on = l.code === active;
            return (
              <button
                key={l.code}
                onClick={() => setActive(l.code)}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-[13px] transition-colors",
                  on
                    ? "border-accent/40 bg-accent/12 text-accent"
                    : "border-line text-fg-muted hover:border-line-strong hover:text-fg"
                )}
              >
                <span className="text-base leading-none">{l.flag}</span>
                <span className="truncate">{l.name}</span>
              </button>
            );
          })}
        </div>

        {/* Translation chat */}
        <div className="mt-4 space-y-2.5 border-t border-line bg-surface/60 px-5 py-4">
          <div className="flex justify-end">
            <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-info px-3.5 py-2 text-[13px] text-canvas">
              Where is the nearest first-aid station?
            </div>
          </div>
          <div className="flex justify-start">
            <div className="max-w-[80%] rounded-2xl rounded-bl-sm bg-elevated px-3.5 py-2 text-[13px] text-fg">
              ¿Dónde está la estación de primeros auxilios más cercana?
              <span className="caption mt-1 block text-fg-faint">
                {activeLang?.flag} {activeLang?.name}
              </span>
            </div>
          </div>
        </div>

        {/* Quick phrases */}
        <div className="flex flex-wrap gap-1.5 px-5 pt-3">
          {quickPhrases.map((p) => (
            <span
              key={p}
              className="rounded-full border border-line px-2.5 py-1 text-[12px] text-fg-muted"
            >
              {p}
            </span>
          ))}
        </div>

        {/* Input bar */}
        <div className="flex items-center gap-2 border-t border-line p-4">
          <Button size="icon" variant="ghost" aria-label="Camera scan">
            <Camera />
          </Button>
          <input
            placeholder="Type a message to translate…"
            className="h-10 flex-1 rounded-[10px] border border-line bg-elevated px-3.5 text-sm text-fg placeholder:text-fg-faint outline-none focus:border-accent/60"
          />
          <Button size="icon" variant="ghost" aria-label="Voice input">
            <Mic className="text-accent" />
          </Button>
          <Button size="icon" aria-label="Send">
            <Send />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
