"use client";

// Client component: getDeal() runs in the browser with the student's session, so
// redeemed_today ("Already used today") is right. lib/supabase wrappers are browser-only.
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getDeal, liveUntil, type DealDetail } from "@/lib/supabase";
import { BackButton } from "@/components/student/back-button";
import { useSignedIn } from "@/components/student/use-signed-in";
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
      <div className="text-center">
        <BackButton className="mb-6" />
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
  const signedIn = useSignedIn();
  const left = until ? countdownLabel(until, now) : null; // "2:19 left", "8d left" or "Ending now"
  const leftValue = left?.endsWith(" left") ? left.slice(0, -5) : null;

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
        <BackButton className="absolute top-[max(16px,env(safe-area-inset-top))] left-4" />
        {until && (
          <span className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-pill bg-ink py-[7px] pr-3 pl-2.5 text-[13px] font-bold whitespace-nowrap text-white" suppressHydrationWarning>
            <svg {...icon} width={14} height={14} strokeWidth={2.6} className="text-orange-light"><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2 2" /><path d="M9 2h6" /></svg>
            <span className="tabular-nums">{leftValue ?? left}</span>
            {leftValue && <span className="font-medium text-border-strong">left</span>}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-4 px-5 pt-5 lg:px-0">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-ink-muted">{deal.business.name}{deal.business.is_truck ? " · food truck" : ""}</span>
            {deal.students_only && (
              <span className="flex items-center gap-1 rounded-pill bg-peach px-[9px] py-[3px] text-xs font-extrabold whitespace-nowrap text-brown">
                <svg {...icon} width={12} height={12} strokeWidth={2.6}><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /></svg>
                UCR students only
              </span>
            )}
          </div>
          <h1 className="text-[34px] leading-[1.05] tracking-[-1px]">{deal.title}</h1>
          {deal.description && <p className="text-[15px] leading-normal text-ink-muted">{deal.description}</p>}
        </div>

        <ul className="flex flex-col divide-y divide-border-soft rounded-[20px] bg-surface">
          <InfoRow tone="green" title={deal.business.address} detail={deal.business.is_truck ? "Food truck · spot can change" : null}>
            <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" />
          </InfoRow>
          <InfoRow tone="green" title={hours ? `Open today ${hours}` : "Closed today"} detail={deal.business.open_now ? "Open now" : "Closed now"} strong={deal.business.open_now}>
            <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
          </InfoRow>
          <InfoRow tone="peach" title={dealRunsLabel(deal, now)} detail={left ? (leftValue ? `Ends in ${leftValue}` : left) : deal.status === "scheduled" ? "Not live yet" : "Not live right now"}>
            <rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" />
          </InfoRow>
        </ul>
      </div>

      <div className="fixed inset-x-0 bottom-[calc(57px+env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-md flex-col gap-2 border-t border-border bg-bg-student px-5 pt-3.5 pb-4 lg:static lg:mt-6 lg:max-w-none lg:border-0 lg:bg-transparent lg:px-0">
        {canRedeem && signedIn === false ? (
          <>
            <Link href={`/sign-in?next=${encodeURIComponent(`/deals/${deal.id}`)}`} className="flex h-[60px] items-center justify-center rounded-[18px] bg-ink font-heading text-xl font-extrabold text-white">
              Sign in to redeem
            </Link>
            <p className="text-center text-[13px] text-ink-muted">Use your @ucr.edu email. You&apos;ll come right back to this deal.</p>
          </>
        ) : canRedeem ? (
          <>
            <Link href={`/scan?deal=${deal.id}`} className="flex h-[60px] items-center justify-center gap-2.5 rounded-[18px] bg-orange font-heading text-xl font-extrabold text-ink shadow-[0_8px_20px_rgba(255,138,31,0.35)] lg:hidden">
              <svg {...icon} width={22} height={22} strokeWidth={2.4}><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" /><path d="M7 12h10" /></svg>
              Redeem in store
            </Link>
            <p className="text-center text-[13px] text-ink-muted lg:hidden">You&apos;ll scan the Grove code at the counter</p>
            <p className="hidden rounded-[18px] bg-peach px-4 py-4 text-center font-semibold text-brown lg:block">Open Grove on your phone to redeem</p>
          </>
        ) : (
          <p className="rounded-[18px] bg-peach px-4 py-4 text-center font-semibold text-brown">
            {deal.redeemed_today ? "Already used today. It'll be ready again tomorrow." : "Not live right now"}
          </p>
        )}
      </div>
    </div>
  );
}

function InfoRow({ tone, title, detail, strong = false, children }: { tone: "green" | "peach"; title: string; detail: string | null; strong?: boolean; children: React.ReactNode }) {
  return (
    <li className="flex gap-3 px-4 py-3.5">
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${tone === "green" ? "bg-green-tint text-green-dark" : "bg-peach text-brown"}`}>
        <svg {...icon}>{children}</svg>
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[15px] font-bold [overflow-wrap:anywhere]">{title}</span>
        {detail && <span className={`text-[13px] ${strong ? "font-bold text-green-dark" : "text-ink-muted"}`}>{detail}</span>}
      </span>
    </li>
  );
}
