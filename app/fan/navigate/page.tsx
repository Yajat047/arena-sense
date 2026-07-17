"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Send, ArrowUp, Sparkles } from "lucide-react";
import { ChatBubble } from "@/components/chat-bubble";
import { LiveDot } from "@/components/live-dot";
import { Button } from "@/components/ui/button";
import {
  pulseGuideKB,
  pulseGuideIntro,
  pulseGuideStarters,
  pulseGuideFallback,
  type ChatMsg,
  type PulseAnswer,
} from "@/lib/mock-data";

let idSeq = 0;
const nextId = () => `msg-${++idSeq}`;

const KB_BY_ID = Object.fromEntries(pulseGuideKB.map((k) => [k.id, k]));

function matchAnswer(text: string): PulseAnswer | null {
  const t = text.toLowerCase();
  let best: { a: PulseAnswer; score: number } | null = null;
  for (const a of pulseGuideKB) {
    for (const kw of a.keywords) {
      if (t.includes(kw)) {
        const score = kw.length;
        if (!best || score > best.score) best = { a, score };
      }
    }
  }
  return best?.a ?? null;
}

export default function NavigatePage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    { id: nextId(), from: "ai", text: pulseGuideIntro },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(pulseGuideStarters);
  const [typing, setTyping] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, typing]);

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  function respond(answer: PulseAnswer | null, userText: string) {
    setMessages((m) => [
      ...m,
      { id: nextId(), from: "user", text: userText },
    ]);
    setSuggestions([]);
    setTyping(true);

    const t = setTimeout(() => {
      setTyping(false);
      if (answer) {
        setMessages((m) => [
          ...m,
          { id: nextId(), from: "ai", text: answer.a, map: answer.map },
        ]);
        setSuggestions(answer.followUps);
      } else {
        setMessages((m) => [
          ...m,
          { id: nextId(), from: "ai", text: pulseGuideFallback },
        ]);
        setSuggestions(pulseGuideStarters);
      }
    }, 750 + Math.random() * 400);
    timers.current.push(t);
  }

  function handleChip(id: string) {
    const answer = KB_BY_ID[id];
    if (!answer) return;
    respond(answer, answer.q);
  }

  function handleSend() {
    const text = input.trim();
    if (!text) return;
    setInput("");
    respond(matchAnswer(text), text);
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-8.5rem)] w-full max-w-3xl flex-col sm:h-[calc(100dvh-9rem)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-line pb-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-[10px] border border-accent/25 bg-accent/10">
            <Sparkles className="size-4 text-accent" />
          </span>
          <div>
            <p className="font-display text-[15px] font-semibold leading-tight">
              PulseGuide
            </p>
            <LiveDot label="Online · AI Navigator" />
          </div>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto py-4 pr-0.5"
      >
        {messages.map((msg) => (
          <ChatBubble key={msg.id} msg={msg} />
        ))}
        {typing && <TypingBubble />}
      </div>

      {/* Suggestions + input */}
      <div className="border-t border-line pt-3">
        {suggestions.length > 0 && (
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
            {suggestions.map((id) => {
              const kb = KB_BY_ID[id];
              if (!kb) return null;
              return (
                <button
                  key={id}
                  onClick={() => handleChip(id)}
                  className="shrink-0 rounded-full border border-line px-3 py-1.5 text-[12px] text-fg-muted transition-colors hover:border-accent/40 hover:text-accent"
                >
                  {kb.q}
                </button>
              );
            })}
          </div>
        )}
        <div className="flex items-center gap-2">
          <div className="flex flex-1 items-center rounded-[10px] border border-line bg-elevated pr-1 focus-within:border-accent/60">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask PulseGuide anything…"
              className="h-10 flex-1 bg-transparent px-3.5 text-sm text-fg placeholder:text-fg-faint outline-none"
            />
            <Button size="icon" variant="ghost" aria-label="Voice input">
              <Mic className="text-accent" />
            </Button>
          </div>
          <Button size="icon" aria-label="Send" onClick={handleSend}>
            {input ? <ArrowUp /> : <Send />}
          </Button>
        </div>
      </div>
    </div>
  );
}

function TypingBubble() {
  return (
    <div className="flex justify-start">
      <div className="rounded-2xl rounded-bl-sm border border-line bg-elevated px-4 py-3">
        <span className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="size-1.5 animate-bounce rounded-full bg-fg-faint"
              style={{ animationDelay: `${i * 0.15}s`, animationDuration: "0.9s" }}
            />
          ))}
        </span>
      </div>
    </div>
  );
}
