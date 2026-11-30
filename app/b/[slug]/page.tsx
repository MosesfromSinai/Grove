"use client";

// Client component: lib/supabase wrappers are browser-only, like the deal page.
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getBusinessBySlug, getDealsNearby, liveUntil } from "@/lib/supabase";
import { distanceLabel, untilLabel } from "@/components/student/format";
import type { LiveDeal } from "@/components/student/deal-card";
import { SpotTile } from "@/components/brand/spot-tile";
import { StatusPill } from "@/components/map/status-pill";
import { isTestBusiness } from "@/lib/geo/nearby";

type Sticker = Awaited<ReturnType<typeof getBusinessBySlug>>;

export default function StickerPage() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-student px-4 py-6 text-ink">
      <Suspense fallback={<p className="pt-10 text-center text-ink-muted">Loading…</p>}>
        <StickerContent />
      </Suspense>
    </div>
  );
}

function StickerContent() {
  const { slug } = useParams<{ slug: string }>();
  const [result, setResult] = useState<Sticker | undefined>(undefined); // undefined = loading
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getBusinessBySlug({ slug })
      .then((r) => !cancelled && setResult(r))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (failed) {
    return <p className="pt-10 text-center text-ink-muted">Couldn&apos;t load this restaurant. Check your connection and try again.</p>;
  }

  if (result === undefined) return <p className="pt-10 text-center text-ink-muted">Loading…</p>;

  if (!result) {
    return (
      <div className="pt-10 text-center">
        <h1 className="text-2xl">We couldn&apos;t find that restaurant</h1>
        <p className="mt-2 text-ink-muted">The sticker may be damaged or out of date.</p>
        <Link href="/feed" className="mt-6 inline-flex min-h-11 items-center rounded-button bg-ink px-6 font-semibold text-white">
          Browse deals
        </Link>
      </div>
    );
  }

  return <StickerView business={result.business} liveDeals={result.liveDeals} />;
}

type Found = NonNullable<Sticker>;
const chevron = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-ink-muted" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>;
const tag = <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="7.5" r="1.5" /></svg>;

function DealRow({ href, title, detail }: { href: string; title: string; detail: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-[18px] bg-surface p-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-peach-deep text-brown">{tag}</span>
      <span className="flex min-w-0 grow flex-col gap-0.5">
        <span className="text-[15px] font-extrabold [overflow-wrap:anywhere]">{title}</span>
        <span className="truncate text-[13px] text-ink-muted">{detail}</span>
      </span>
      {chevron}
    </Link>
  );
}

// Sticker landing (docs/design/mockups/NoDeals.dc.html). With no live deal it shows the spot
// and live deals nearby instead; with live deals it lists them. The follow-for-alerts button
// is left out (push is a stretch goal).
function StickerView({ business, liveDeals }: Found) {
  const [nearby, setNearby] = useState<LiveDeal[]>([]);
  useEffect(() => {
    if (liveDeals.length) return;
    let cancelled = false;
    getDealsNearby({ lat: business.lat, lng: business.lng, radiusM: 3000, hasDeals: true })
      .then((rows) => !cancelled && setNearby(rows.filter((r): r is LiveDeal => r.has_deal && r.business_id !== business.id && !isTestBusiness(r.business_name)).slice(0, 3)))
      .catch(() => {});
    return () => { cancelled = true; };
  }, [business, liveDeals.length]);
  const empty = liveDeals.length === 0;

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-2">
        <Link href="/map" aria-label="Close" className="flex size-11 items-center justify-center rounded-full border border-border bg-surface">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </Link>
        <span className="truncate text-[13px] font-bold text-ink-muted">Scanned at {business.name}</span>
        <span className="size-11 shrink-0" aria-hidden="true" />
      </div>

      {empty && (
        <div className="mt-8 flex flex-col items-center gap-[18px] px-2 text-center">
          <div className="flex size-[150px] items-center justify-center rounded-full bg-green-tint">
            <svg width="96" height="96" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 28h48a24 22 0 0 1-48 0z" fill="#FFFDF8" stroke="#1A2019" strokeWidth="2.2" strokeLinejoin="round" /><path d="M20 50h24" stroke="#1A2019" strokeWidth="2.2" strokeLinecap="round" /><path d="M24 22c0-4 3-6 3-10M33 22c0-4 3-6 3-10" fill="none" stroke="#7FB892" strokeWidth="2.4" strokeLinecap="round" /></svg>
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-[30px] leading-[1.1] tracking-[-0.8px]">No deals right now at this spot.</h1>
            <p className="text-[15px] leading-normal text-ink-muted">Check back soon, or grab one of the deals nearby.</p>
          </div>
        </div>
      )}

      <div className={`${empty ? "mt-8" : "mt-6"} flex items-center gap-3 rounded-[20px] bg-surface p-3.5`}>
        <SpotTile name={business.name} truck={business.is_truck} />
        <span className="flex min-w-0 grow flex-col gap-[3px]">
          {empty ? <span className="font-extrabold [overflow-wrap:anywhere]">{business.name}</span> : <h1 className="text-xl [overflow-wrap:anywhere]">{business.name}</h1>}
          <span className="truncate text-[13px] text-ink-muted">{business.address}</span>
        </span>
        <StatusPill open={business.open_now} />
      </div>

      {empty ? (
        nearby.length > 0 && (
          <section className="mt-8 flex flex-col gap-2.5" aria-labelledby="nearby-h">
            <div className="flex items-baseline justify-between">
              <h2 id="nearby-h" className="text-lg">Deals nearby instead</h2>
              <Link href="/feed" className="text-sm font-bold text-green-dark">See all</Link>
            </div>
            {nearby.map((d) => <DealRow key={d.deal_id} href={`/deals/${d.deal_id}`} title={d.title} detail={`${d.business_name} · ${distanceLabel(d.distance_m)}`} />)}
          </section>
        )
      ) : (
        <section className="mt-6 flex flex-col gap-2.5" aria-label="Live deals">
          {liveDeals.map((d) => <DealRow key={d.id} href={`/deals/${d.id}`} title={d.title} detail={(() => { const end = liveUntil(d); return end ? untilLabel(end) : "Live now"; })()} />)}
          <p className="mt-2 text-sm text-ink-fine">To redeem, open a deal in Grove, tap Redeem in store, and scan this sticker.</p>
        </section>
      )}
    </div>
  );
}
