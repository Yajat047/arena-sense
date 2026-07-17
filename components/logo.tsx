import Link from "next/link";
import { cn } from "@/lib/utils";

/** ArenaSense wordmark — geometric mark + Space Grotesk type. */
export function Logo({
  className,
  href = "/",
  size = "md",
}: {
  className?: string;
  href?: string;
  size?: "sm" | "md" | "lg";
}) {
  const type =
    size === "lg" ? "text-2xl" : size === "sm" ? "text-[15px]" : "text-lg";
  const mark = size === "lg" ? "size-7" : "size-6";

  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      <span
        className={cn(
          "grid shrink-0 place-items-center rounded-[7px] border border-accent/30 bg-accent/10",
          mark
        )}
        aria-hidden
      >
        <svg viewBox="0 0 24 24" className="size-3.5 text-accent" fill="none">
          <path
            d="M12 3v18M4 8l8-5 8 5M4 8v8l8 5 8-5V8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span
        className={cn(
          "font-display font-bold tracking-tight text-fg",
          type
        )}
      >
        Arena<span className="text-accent">Sense</span>
      </span>
    </Link>
  );
}
