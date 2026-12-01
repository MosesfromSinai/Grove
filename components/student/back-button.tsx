"use client";

// Round 44px back button (docs/design/mockups/DealDetail.dc.html). It goes back through
// browser history when the student got here inside Grove; when the page was opened straight
// from a link (a flyer QR, a group chat), it goes to the map instead of leaving Grove.
import { useEffect, useState } from "react";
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

function hasInAppHistory(): boolean {
  let seen = 0;
  try { seen = Number(sessionStorage.getItem(KEY) ?? "0"); } catch { /* blocked */ }
  return seen > 1 && window.history.length > 1;
}

// fallback: where to go with no in-app history (students: the map; businesses: the dashboard).
export function useGoBack(fallback = "/map") {
  const router = useRouter();
  return () => (hasInAppHistory() ? router.back() : router.push(fallback));
}

type BackProps = { label?: string; tone?: "light" | "dark"; className?: string; fallback?: string; onlyWithHistory?: boolean; onBack?: () => void };

// onlyWithHistory: on home screens (Map, the dashboard overview) the button shows only when
// there is somewhere inside Grove to go back to. onBack: close something instead (the filter sheet).
export function BackButton({ label = "Back", tone = "light", className = "", fallback = "/map", onlyWithHistory = false, onBack }: BackProps) {
  const goBack = useGoBack(fallback);
  const [show, setShow] = useState(!onlyWithHistory);
  // Checked after mount (a new page mounts a new button), once NavTracker has counted the view.
  useEffect(() => { if (onlyWithHistory) queueMicrotask(() => setShow(hasInAppHistory())); }, [onlyWithHistory]);
  if (!show) return null;
  return (
    <button type="button" onClick={onBack ?? goBack} aria-label={label}
      className={`flex size-11 shrink-0 items-center justify-center rounded-full ${tone === "dark" ? "bg-white/15 text-white" : "bg-surface text-ink shadow-card"} ${className}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5" /><path d="m11 18-6-6 6-6" /></svg>
    </button>
  );
}
