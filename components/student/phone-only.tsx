"use client";

// Scanning and redeeming are phone-only. At 1024px and wider this shows a note instead,
// and the scanner never mounts (so the camera is never requested on a computer).
import { useSyncExternalStore, type ReactNode } from "react";
import { BackButton } from "./back-button";

const QUERY = "(min-width: 1024px)";
function subscribe(change: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

export function PhoneOnly({ children }: { children: ReactNode }) {
  // null on the server: render nothing until the screen width is known.
  const desktop = useSyncExternalStore<boolean | null>(subscribe, () => window.matchMedia(QUERY).matches, () => null);
  if (desktop === null) return null;
  if (!desktop) return <>{children}</>;
  return (
    <div className="mx-auto max-w-md">
    <BackButton className="mb-4" />
    <div className="rounded-card bg-surface p-8 text-center shadow-card">
      <h1 className="text-2xl">Open Grove on your phone to redeem</h1>
      <p className="mt-2 text-ink-muted">Redeeming needs your phone&apos;s camera and location at the counter.</p>
    </div>
    </div>
  );
}
