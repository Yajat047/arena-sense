import { Navigation } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMsg } from "@/lib/mock-data";

/** PulseGuide chat bubble. AI = elevated surface (left), user = info blue (right). */
export function ChatBubble({ msg }: { msg: ChatMsg }) {
  const isAi = msg.from === "ai";

  return (
    <div className={cn("flex", isAi ? "justify-start" : "justify-end")}>
      <div
        className={cn(
          "max-w-[82%] rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed",
          isAi
            ? "rounded-bl-sm border border-line bg-elevated text-fg"
            : "rounded-br-sm bg-info text-canvas"
        )}
      >
        {isAi && (
          <span className="caption mb-1.5 block text-accent">PulseGuide</span>
        )}
        {msg.text}

        {msg.map && <MiniRouteMap />}
      </div>
    </div>
  );
}

/** Inline mini-map with a route line, rendered inside an AI bubble. */
function MiniRouteMap() {
  return (
    <div className="mt-3 overflow-hidden rounded-[10px] border border-line bg-canvas">
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        <span className="caption text-fg-faint">Suggested Route</span>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
          <Navigation className="size-3" />
          220 m · 4 min
        </span>
      </div>
      <svg viewBox="0 0 260 90" className="h-24 w-full">
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path
              d="M20 0H0V20"
              fill="none"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="260" height="90" fill="url(#grid)" />
        <path
          d="M24 66 C 80 66, 90 30, 150 30 S 220 30, 236 26"
          fill="none"
          stroke="#00E5A0"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="1 7"
        />
        <circle cx="24" cy="66" r="5" fill="#3D8BFD" />
        <circle cx="236" cy="26" r="5" fill="#00E5A0" />
      </svg>
    </div>
  );
}
