import { Suspense } from "react";
import { BottomNav } from "@/components/student/bottom-nav";

// Phone: one 390px-wide column above the bottom tabs. Desktop (1024px+): a top bar and a
// centered 720px column; the map page fills the screen on its own.
export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh w-full flex-col bg-student text-ink">
      <main className="mx-auto w-full max-w-md flex-1 px-4 pt-4 pb-24 lg:max-w-[720px] lg:px-6 lg:pt-[96px] lg:pb-12">{children}</main>
      <Suspense fallback={null}>
        <BottomNav />
      </Suspense>
    </div>
  );
}
