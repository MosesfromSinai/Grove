"use client";

// Client component: getDeal() runs in the browser with the student's session, so
// redeemed_today ("Already used today") is right. lib/supabase wrappers are browser-only.
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getDeal, liveUntil, type DealDetail } from "@/lib/supabase";
import { countdownLabel, dealRunsLabel, hoursTodayLabel } from "@/components/student/format";

export default function DealPage() {
  return (
    <Suspense fallback={<p className="pt-10 text-center text-ink-muted">Loading…</p>}>
      <DealContent />
    </Suspense>
  );
}

function DealContent() {
  const { id } = useParams<{ id: string }>();
  const [deal, setDeal] = useState<DealDetail | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getDeal({ id })
      .then((d) => !cancelled && setDeal(d))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (failed) {
    return <p className="pt-10 text-center text-ink-muted">Couldn&apos;t load this deal. Check your connection and try again.</p>;
  }

  if (deal === undefined) return <p className="pt-10 text-center text-ink-muted">Loading…</p>;

  if (!deal) {
    return (
      <div className="pt-10 text-center">
        <h1 className="text-2xl">Deal not found</h1>
        <p className="mt-2 text-ink-muted">This deal may have ended or the link is wrong.</p>
        <Link href="/feed" className="mt-6 inline-flex min-h-11 items-center rounded-button bg-ink px-6 font-semibold text-white">
          Back to deals
        </Link>
      </div>
    );
  }

  return <DealView deal={deal} />;
}

const icon = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

// Deal detail (docs/design/mockups/DealDetail.dc.html): 300px colored header with the back
// button and countdown, business and badge, title, description, info card, sticky Redeem.
function DealView({ deal }: { deal: DealDetail }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);
  const until = deal.status === "live" ? liveUntil(deal, new Date(now)) : null;
  const hours = hoursTodayLabel(deal.business.hours, now);
  const canRedeem = deal.status === "live" && !deal.redeemed_today;

  return (
    <div className="-mx-4 -mt-4 pb-40 lg:mx-0 lg:mt-0 lg:pb-0">
      <div className="relative flex h-[300px] items-center justify-center overflow-hidden bg-peach-deep lg:rounded-card">
        <span className="absolute -right-[50px] -bottom-[70px] size-[220px] rounded-full bg-orange-light/40" aria-hidden="true" />
        <span className="absolute -top-10 -left-10 size-[140px] rounded-full bg-peach" aria-hidden="true" />
        {deal.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={deal.photo_url} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="relative text-brown" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="7.5" r="1.5" /></svg>
        )}
        <Link href="/feed" aria-label="Back to deals" className="absolute top-4 left-4 flex size-11 items-center justify-center rounded-full bg-surface shadow-card">
          <svg {...icon} width={20} height={20} strokeWidth={2.4}><path d="M19 12H5" /><path d="m11 18-6-6 6-6" /></svg>
        </Link>
        {until && (
          <span className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-pill bg-ink py-[7px] pr-3 pl-2.5 text-[13px] font-bold whitespace-nowrap text-white" suppressHydrationWarning>
            <svg {...icon} width={14} height={14} strokeWidth={2.6} className="text-orange-light"><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2 2" /><path d="M9 2h6" /></svg>
            <span className="tabular-nums">{countdownLabel(until, now).replace(" left", "")}</span>
            <span className="font-medium text-border-strong">left</span>
          </span>
        )}
      </div>

    </div>
  );
}
