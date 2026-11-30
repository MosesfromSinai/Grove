"use client";

// Round 44px back button (docs/design/mockups/DealDetail.dc.html). It goes back through
// browser history when the student got here inside Grove; when the page was opened straight
// from a link (a flyer QR, a group chat), it goes to the map instead of leaving Grove.
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

const KEY = "grove-pages-seen";

// Counts in-app page views for this tab, so a direct open (count 1) has nowhere to go back to.
export function NavTracker() {
  const pathname = usePathname();
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, String(Number(sessionStorage.getItem(KEY) ?? "0") + 1));
    } catch {
      // Storage blocked: back falls back to the map.
    }
  }, [pathname]);
  return null;
}

export function useGoBack(fallback = "/map") {
  const router = useRouter();
  return () => {
    let seen = 0;
    try { seen = Number(sessionStorage.getItem(KEY) ?? "0"); } catch { /* blocked */ }
    if (seen > 1 && window.history.length > 1) router.back();
    else router.push(fallback);
  };
}

export function BackButton({ label = "Back", tone = "light", className = "" }: { label?: string; tone?: "light" | "dark"; className?: string }) {
  const goBack = useGoBack();
  return (
    <button type="button" onClick={goBack} aria-label={label}
      className={`flex size-11 shrink-0 items-center justify-center rounded-full ${tone === "dark" ? "bg-white/15 text-white" : "bg-surface text-ink shadow-card"} ${className}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5" /><path d="m11 18-6-6 6-6" /></svg>
    </button>
  );
}
