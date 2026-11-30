"use client";

// Redeemed (docs/design/mockups/Redeemed.dc.html): moving stripes, pulsing check with a spinning
// dashed ring, the cream card with a shine sweep and a live clock with seconds. These always
// run, so staff can tell a live screen from a screenshot.
import { useGoBack } from "./back-button";
import { useEffect, useState } from "react";
import type { Redemption } from "@/lib/supabase";

const stripes = { backgroundImage: "repeating-linear-gradient(135deg, rgba(255,255,255,0.07) 0 18px, transparent 18px 36px)", backgroundSize: "102px 102px" };

export function RedeemedView({ redemption }: { redemption: Redemption }) {
  const [now, setNow] = useState(() => new Date());
  const goBack = useGoBack();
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
          <button type="button" onClick={goBack} aria-label="Close" className="flex size-11 items-center justify-center rounded-full bg-white/15 text-white">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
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

        <section aria-label="Redemption details" className="relative mt-8 flex flex-col gap-3.5 overflow-hidden rounded-[28px] bg-bg-student p-[22px] text-ink shadow-[0_18px_40px_rgba(0,0,0,0.22)]">
          <span className="grove-shine absolute -top-5 left-0 h-[300px] w-[70px] rotate-[18deg] bg-orange-light/20" aria-hidden="true" />
          <div className="relative flex flex-col gap-1">
            <span className="text-[13px] font-bold text-ink-muted">{redemption.business_name}</span>
            <span className="font-heading text-[28px] leading-[1.05] font-extrabold tracking-[-0.6px]">{redemption.deal_title}</span>
          </div>
          <div className="relative h-px bg-border" />
          <div className="relative flex items-end justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] font-extrabold tracking-[1px] text-ink-muted">LIVE TIME</span>
              <span aria-live="off" className="font-heading text-[34px] leading-none font-extrabold tracking-[-0.5px] whitespace-nowrap text-green-dark tabular-nums" suppressHydrationWarning>
                {now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit" })}
              </span>
              <span className="text-[13px] text-ink-muted" suppressHydrationWarning>
                {now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} · redeemed just now
              </span>
            </div>
            <span className="flex items-center gap-1.5 rounded-pill bg-green-tint px-2.5 py-1.5 text-xs font-extrabold text-green-dark">
              <span className="relative size-2"><span className="grove-pulse absolute inset-0 rounded-full bg-green" style={{ animationDuration: "1.2s" }} /><span className="absolute inset-0 rounded-full bg-green" /></span>LIVE
            </span>
          </div>
          <p className="relative flex items-center gap-2 text-[13px] text-ink-nav">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="text-green" aria-hidden="true"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="m9 12 2 2 4-4" /></svg>
            Verified UCR student
          </p>
        </section>

        <p className="mt-8 text-center font-heading text-2xl font-extrabold tracking-[-0.4px]">Show this to the cashier.</p>
        <button type="button" onClick={goBack} className="mt-auto flex h-[54px] items-center justify-center rounded-2xl border-2 border-bg-student/60 font-extrabold text-bg-student">
          Done
        </button>
      </div>
    </div>
  );
}
