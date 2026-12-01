"use client";

// Phone: the selected spot as a compact card inside the bottom of the map card. Monogram,
// name, open/closed and miles, then the deal with View deal, or "No deal right now" with
// View spot (which scrolls to the spot's row in the list below).
import Link from "next/link";
import { X } from "lucide-react";
import { SpotTile } from "@/components/brand/spot-tile";
import { formatDistance, type MapBusiness } from "@/lib/geo/nearby";
import { StatusPill } from "./status-pill";

type Props = { spot: MapBusiness; onClose: () => void; onViewSpot: () => void; className?: string };

export function SpotCard({ spot, onClose, onViewSpot, className = "" }: Props) {
  const deal = spot.deals[0];
  const action = "flex h-10 shrink-0 items-center rounded-button px-4 text-sm font-extrabold whitespace-nowrap";
  return (
    <section aria-label={`${spot.name} details`} className={`rounded-[18px] bg-surface p-3 shadow-card ${className}`}>
      <div className="flex items-start gap-3">
        <SpotTile name={spot.name} truck={spot.isTruck} />
        <div className="min-w-0 grow">
          <h2 className="font-sans text-base font-extrabold tracking-normal [overflow-wrap:anywhere]">{spot.name}</h2>
          <p className="mt-0.5 flex items-center gap-2 text-sm whitespace-nowrap text-ink-muted"><StatusPill open={spot.openNow} />{formatDistance(spot.distanceM)}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close spot" className="-mt-1 -mr-1 flex size-11 shrink-0 items-center justify-center rounded-full text-ink-muted">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="mt-2.5 flex items-center gap-3">
        <p className={`min-w-0 grow truncate text-sm ${deal ? "font-bold text-brown" : "text-ink-muted"}`}>{deal ? deal.title : "No deal right now"}</p>
        {deal ? <Link href={`/deals/${deal.deal_id}`} className={`${action} bg-green text-white`}>View deal</Link>
          : <button type="button" onClick={onViewSpot} className={`${action} border border-border-strong text-ink`}>View spot</button>}
      </div>
    </section>
  );
}
