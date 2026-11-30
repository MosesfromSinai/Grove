import { Suspense } from "react";
import { BottomNav } from "./bottom-nav";
import { NavTracker } from "./back-button";

// Phone: one column above the bottom tabs, clear of the notch and the Safari bar.
// Desktop (1024px+): the top bar and a centered column inside the same 1280px container.
// Used by every student page, including the sticker landing page (/b/<slug>).
export function StudentShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh w-full flex-col bg-student text-ink">
      <main className="mx-auto w-full max-w-md flex-1 px-4 pt-[max(16px,env(safe-area-inset-top))] pb-[calc(96px+env(safe-area-inset-bottom))] lg:max-w-[768px] lg:px-6 lg:pt-[96px] lg:pb-12">{children}</main>
      <Suspense fallback={null}>
        <BottomNav />
        <NavTracker />
      </Suspense>
    </div>
  );
}
