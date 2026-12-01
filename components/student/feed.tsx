"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getDealsNearby } from "@/lib/supabase";
import { useLocation } from "@/lib/geo/use-location";
import { groupNearbyBusinesses, isTestBusiness, type MapBusiness } from "@/lib/geo/nearby";
import { SpotList } from "@/components/map/spot-list";
import { DealCard, type LiveDeal } from "./deal-card";
import { useSignedIn } from "./use-signed-in";
import { BackButton } from "./back-button";

// UC Riverside campus center. Same value as UCR_CENTER in mocks/data.ts, which
// lib/supabase doesn't re-export. Module-level so the reference stays stable.
const CAMPUS = { lat: 33.9737, lng: -117.3281 };
const RADIUS_M = 5000;

type Result = { key: string; deals: LiveDeal[]; spots: MapBusiness[]; failed: boolean };

export function Feed() {
  const {
    coordinates,
    status,
    locate,
    useCampus: backToCampus, // aliased so the hooks lint rule doesn't mistake it for a hook
  } = useLocation(CAMPUS);
  const [result, setResult] = useState<Result | null>(null);
  const signedIn = useSignedIn();

  const { lat, lng } = coordinates;
  const key = `${lat},${lng}`;

  useEffect(() => {
    let cancelled = false;
    // One read gives both the live deals and, for the empty state, the spots around campus.
    getDealsNearby({ lat, lng, radiusM: RADIUS_M })
      .then((rows) => {
        if (cancelled) return;
        const deals = rows.filter((r): r is LiveDeal => r.has_deal && !isTestBusiness(r.business_name));
        setResult({ key, deals, spots: groupNearbyBusinesses(rows), failed: false });
      })
      .catch(() => {
        if (!cancelled) setResult({ key, deals: [], spots: [], failed: true });
      });
    return () => {
      cancelled = true;
    };
  }, [lat, lng, key]);

  const loading = result?.key !== key;

  const where =
    status === "located"
      ? "Showing deals near you"
      : status === "locating"
        ? "Finding you…"
        : "Showing deals near campus";

  return (
    <div>
      <BackButton className="mb-3" />
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-4xl">Deals</h1>
          <p className="mt-1 text-ink-muted">
            {loading || !result ? where : result.deals.length ? `${result.deals.length} live ${status === "located" ? "near you" : "near campus"} right now` : "Nothing live right now"}
          </p>
        </div>
        <button
          onClick={status === "located" ? backToCampus : locate}
          disabled={status === "locating"}
          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-pill border border-border-strong bg-surface px-4 text-sm font-bold text-ink disabled:opacity-50"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
          {status === "located" ? "Back to campus" : "Nearest"}
        </button>
      </div>

      {signedIn === false && (
        <div className="mb-4 flex items-center gap-3 rounded-card bg-surface p-4 shadow-card">
          <p className="min-w-0 grow text-sm text-ink-muted"><b className="text-ink">Browsing as a guest.</b> Sign in with your @ucr.edu email to redeem.</p>
          <Link href="/sign-in?next=%2Ffeed" className="flex min-h-11 shrink-0 items-center rounded-button bg-ink px-4 text-sm font-extrabold whitespace-nowrap text-white">Sign in</Link>
        </div>
      )}

      <Link
        href="/club-nights"
        className="mb-4 flex min-h-11 items-center justify-between rounded-button bg-green-tint px-4 py-3 text-sm font-semibold text-green-dark"
      >
        <span>Club nights: claim a night for your club</span>
        <span aria-hidden="true">→</span>
      </Link>

      {(status === "denied" || status === "unavailable" || status === "timeout") && (
        <p className="mb-4 rounded-button bg-peach px-4 py-3 text-sm text-brown">
          We couldn&apos;t get your location, so you&apos;re seeing deals near campus. Allow location in your browser to see
          what&apos;s closest.
        </p>
      )}

      {loading ? (
        <p role="status" className="py-10 text-center text-ink-muted">Loading deals…</p>
      ) : result?.failed ? (
        <p role="alert" className="py-10 text-center text-ink-muted">Couldn&apos;t load deals. Check your connection and try again.</p>
      ) : result && result.deals.length === 0 ? (
        <section aria-labelledby="around-h" className="rounded-card bg-surface px-4 pt-4 pb-1 shadow-card">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="around-h" className="text-xl whitespace-nowrap">Around {status === "located" ? "you" : "campus"}</h2>
            <p role="status" className="text-sm whitespace-nowrap text-ink-muted">{result.spots.length} spots</p>
          </div>
          <SpotList spots={result.spots} hrefFor={(spot) => `/map?spot=${spot.id}`} />
        </section>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {result?.deals.map((deal, i) => (
            <DealCard key={deal.deal_id} deal={deal} index={i} />
          ))}
        </ul>
      )}
    </div>
  );
}