"use client";

// Already used today (docs/design/mockups/UsedToday.dc.html), shown when a scan returns
// ALREADY_REDEEMED_TODAY. The redeemed time comes from the student's own redemptions.
import Link from "next/link";
import { useEffect, useState } from "react";
import { campusClock, getMyRedemptions, type DealDetail } from "@/lib/supabase";
import { redemptionWhenLabel } from "./format";

// Time left until campus midnight, when the once-a-day limit resets: "11:19:05".
function resetIn(nowMs: number): string {
  const [h, m] = campusClock(new Date(nowMs)).time.split(":").map(Number);
  const left = 86_400 - (h * 3600 + m * 60 + new Date(nowMs).getSeconds()); // seconds match in every timezone
  return [Math.floor(left / 3600), Math.floor((left % 3600) / 60), left % 60].map((v, i) => (i ? String(v).padStart(2, "0") : v)).join(":");
}

export function UsedToday({ deal }: { deal: DealDetail }) {
  const [now, setNow] = useState(() => Date.now());
  const [redeemedAt, setRedeemedAt] = useState<string | null>(null);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    getMyRedemptions()
      .then((rows) => setRedeemedAt(rows.find((r) => r.deal_id === deal.id)?.redeemed_at ?? null))
      .catch(() => {});
    return () => clearInterval(t);
  }, [deal.id]);

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-bg-student px-4 pt-4 pb-8">
      <div className="mx-auto flex max-w-md flex-col">
        <div className="flex items-center justify-between gap-2">
          <Link href="/map" aria-label="Close" className="flex size-11 items-center justify-center rounded-full border border-border bg-surface">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </Link>
          <span className="truncate text-[13px] font-bold text-ink-muted">Scanned at {deal.business.name}</span>
          <span className="size-11 shrink-0" aria-hidden="true" />
        </div>
        <div className="mt-8 flex flex-col items-center gap-[18px] px-2 text-center">
          <div className="relative flex size-[150px] items-center justify-center rounded-full bg-peach">
            <svg width="88" height="88" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-ink" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" className="fill-surface-dashboard" /><path d="M3 10h18" /><path d="M8 3v4M16 3v4" /><path d="m9 15 2 2 4-4" /></svg>
            <span className="absolute top-1 right-0 rounded-pill bg-ink px-2.5 py-1.5 text-[13px] font-extrabold text-white">1 / day</span>
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-[30px] leading-[1.1] tracking-[-0.8px]">You&apos;ve already used this deal today.</h1>
            <p className="text-[15px] leading-normal text-ink-muted">Each student can redeem this deal once a day. It&apos;ll be ready again tomorrow.</p>
          </div>
        </div>
