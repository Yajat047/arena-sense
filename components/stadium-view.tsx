"use client";

import dynamic from "next/dynamic";
import { Rotate3d } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Zone } from "@/lib/mock-data";

const Stadium3D = dynamic(() => import("@/components/stadium-3d"), {
  ssr: false,
  loading: () => (
    <div className="as-skeleton grid h-full w-full place-items-center rounded-[10px]">
      <span className="caption text-fg-faint">Rendering stadium…</span>
    </div>
  ),
});

interface StadiumViewProps {
  zones: Zone[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  highlightIds?: string[];
  className?: string;
  /** Aspect ratio of the 3D canvas box, e.g. "16 / 10". */
  ratio?: string;
}

/** 3D stadium heatmap in a fixed-ratio, rounded canvas frame. */
export function StadiumView({
  zones,
  selectedId,
  onSelect,
  highlightIds,
  className,
  ratio = "16 / 10",
}: StadiumViewProps) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-[10px] border border-line bg-canvas",
        className
      )}
      style={{ aspectRatio: ratio }}
    >
      <Stadium3D
        zones={zones}
        selectedId={selectedId}
        onSelect={onSelect}
        highlightIds={highlightIds}
      />
      <span className="pointer-events-none absolute bottom-2.5 right-3 inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas/70 px-2 py-1 text-[10px] text-fg-faint backdrop-blur-sm">
        <Rotate3d className="size-3" />
        Drag to orbit · scroll to zoom
      </span>
    </div>
  );
}
