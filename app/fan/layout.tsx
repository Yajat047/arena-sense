import { Navbar } from "@/components/navbar";
import { BottomTabBar } from "@/components/bottom-tab-bar";

export default function FanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6">
        {children}
      </main>
      <BottomTabBar />
    </div>
  );
}
