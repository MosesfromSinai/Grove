"use client";

// Redeemed (docs/design/mockups/Redeemed.dc.html): moving stripes, pulsing check with a spinning
// dashed ring, the cream card with a shine sweep and a live clock with seconds. These always
// run, so staff can tell a live screen from a screenshot.
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Redemption } from "@/lib/supabase";

const stripes = { backgroundImage: "repeating-linear-gradient(135deg, rgba(255,255,255,0.07) 0 18px, transparent 18px 36px)", backgroundSize: "102px 102px" };

export function RedeemedView({ redemption }: { redemption: Redemption }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-green text-bg-student">
      <div style={stripes} className="grove-stripes pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto flex min-h-full max-w-md flex-col px-5 pt-4 pb-9">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm font-extrabold">
            <span className="flex size-7 items-center justify-center rounded-full bg-bg-student text-green" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14" /><path d="M5 19 13 11" /></svg>
            </span>
            grove · verified visit
          </span>
          <Link href="/map" aria-label="Close" className="flex size-11 items-center justify-center rounded-full bg-white/15 text-white">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </Link>
        </div>
        <div className="mt-14 flex flex-col items-center gap-[18px]">
          <div className="relative size-[132px]">
            <span className="grove-pulse absolute inset-0 rounded-full bg-bg-student" aria-hidden="true" />
            <span className="grove-spin absolute -inset-3.5 rounded-full border-[3px] border-dashed border-bg-student/55" aria-hidden="true" />
            <span role="img" aria-label="Success" className="absolute inset-0 flex items-center justify-center rounded-full bg-bg-student text-green">
              <svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
            </span>
          </div>
          <h1 className="text-[46px] leading-none tracking-[-1.5px] text-bg-student">Redeemed!</h1>
        </div>
