"use client";

// The selected spot in the map's bottom sheet (canvas screen 3): monogram tile, name,
// open/closed and miles, then today's deal and View deal, or "No deal right now".
import Link from "next/link";
import { X } from "lucide-react";
import { SpotTile } from "@/components/brand/spot-tile";
import { untilLabel } from "@/components/student/format";
import { formatDistance, type MapBusiness } from "@/lib/geo/nearby";
import { StatusPill } from "./status-pill";
import { TagPills } from "./spot-list";

export function PinDetails({ business, onClose }: { business: MapBusiness; onClose: () => void }) {
  const deal = business.deals[0];
  return (
    <section aria-labelledby="pin-details-title">
      <div className="flex items-start gap-3">
        <SpotTile name={business.name} truck={business.isTruck} />
        <div className="min-w-0 grow">
          <h2 id="pin-details-title" className="text-xl [overflow-wrap:anywhere]">{business.name}</h2>
          <p className="mt-1 flex items-center gap-2 whitespace-nowrap text-sm text-ink-muted">
            <StatusPill open={business.openNow} />
            {formatDistance(business.distanceM)}
          </p>
          {business.tags.length > 0 && <div className="mt-1.5"><TagPills tags={business.tags} /></div>}
        </div>
        <button type="button" onClick={onClose} aria-label="Close place details"
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface focus-visible:outline-2 focus-visible:outline-green">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      {deal ? (
        <>
          <div className="mt-4 flex items-center gap-3 rounded-card bg-peach p-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-button bg-orange text-ink" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="7.5" r="1.5" /></svg>
            </span>
            <div className="min-w-0">
              <p className="text-xs font-extrabold tracking-wider text-brown">TODAY&apos;S DEAL</p>
              <p className="font-extrabold [overflow-wrap:anywhere]">{deal.title}</p>
              <p className="text-xs whitespace-nowrap text-brown">{deal.students_only ? "UCR students only · " : ""}{untilLabel(deal.live_until)}</p>
            </div>
          </div>
          <Link href={`/deals/${deal.deal_id}`} className="mt-4 flex min-h-13 items-center justify-center rounded-button bg-green font-extrabold text-white hover:bg-green-dark">
            View deal
          </Link>
        </>
      ) : (
        <p className="mt-4 text-ink-muted">No deal right now</p>
      )}
    </section>
  );
}
