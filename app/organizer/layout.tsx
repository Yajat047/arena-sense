import Link from "next/link";
import { ControlBar } from "@/components/control-bar";
import { Button } from "@/components/ui/button";
import { FlaskConical } from "lucide-react";

export default function OrganizerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <ControlBar
        role="Organizer"
        roleTone="gold"
        right={
          <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
            <Link href="/organizer/simulator">
              <FlaskConical className="size-4" />
              Simulator
            </Link>
          </Button>
        }
      />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
