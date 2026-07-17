import { Badge } from "@/components/ui/badge";
import type { Priority, IncidentCategory, Density } from "@/lib/mock-data";

const priorityTone: Record<Priority, "danger" | "warn" | "accent"> = {
  high: "danger",
  medium: "warn",
  low: "accent",
};

export function PriorityPill({ priority }: { priority: Priority }) {
  return <Badge tone={priorityTone[priority]}>{priority}</Badge>;
}

const categoryTone: Record<
  IncidentCategory,
  "danger" | "warn" | "gold" | "info"
> = {
  medical: "danger",
  security: "warn",
  crowd: "gold",
  facilities: "info",
};

export function CategoryPill({ category }: { category: IncidentCategory }) {
  return <Badge tone={categoryTone[category]}>{category}</Badge>;
}

// Density → tone/color helpers shared across heatmap + strips.
export const densityTone: Record<Density, "accent" | "warn" | "danger"> = {
  low: "accent",
  moderate: "warn",
  high: "danger",
};

export const densityHex: Record<Density, string> = {
  low: "#00E5A0",
  moderate: "#FFB020",
  high: "#FF4D5E",
};

export const densityLabel: Record<Density, string> = {
  low: "Low",
  moderate: "Moderate",
  high: "High",
};
