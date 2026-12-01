"use client";

// "Around campus": one spot per row, never a grid on a phone. The name can wrap;
// distance and status never do. Used by the map sheet and the empty Deals feed.
import Link from "next/link";
import { SpotTile } from "@/components/brand/spot-tile";
import { formatDistance, type MapBusiness } from "@/lib/geo/nearby";
import { StatusPill } from "./status-pill";

type Props = { spots: MapBusiness[]; onSelect?: (id: string) => void; hrefFor?: (spot: MapBusiness) => string; selectedId?: string | null };

export function SpotList({ spots, onSelect, hrefFor, selectedId = null }: Props) {
  return (
    <ul className="flex flex-col divide-y divide-border-soft">
      {spots.map((spot) => {
        const body = (
          <>
            <SpotTile name={spot.name} truck={spot.isTruck} />
            <span className="flex min-w-0 grow flex-col gap-0.5">
              <span className="font-extrabold [overflow-wrap:anywhere]">{spot.name}</span>
              {spot.tags.length > 0 && <TagPills tags={spot.tags} />}
              <span className={`truncate text-sm ${spot.deals.length ? "font-semibold text-brown" : "text-ink-muted"}`}>
                {spot.deals[0]?.title ?? "No deal right now"}
              </span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1 whitespace-nowrap">
              <span className="text-sm font-bold text-ink-muted">{formatDistance(spot.distanceM)}</span>
              <StatusPill open={spot.openNow} />
            </span>
          </>
        );
        const picked = spot.id === selectedId;
        const row = `flex min-h-16 w-full items-center gap-3 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green ${picked ? "-mx-3 w-[calc(100%+24px)] rounded-2xl bg-green-tint px-3" : ""}`;
        return (
          <li key={spot.id} id={`spot-${spot.id}`} className="scroll-mt-40">
            {hrefFor ? <Link href={hrefFor(spot)} className={row}>{body}</Link>
              : <button type="button" aria-pressed={picked} onClick={() => onSelect?.(spot.id)} className={row}>{body}</button>}
          </li>
        );
      })}
    </ul>
  );
}

// Dietary tags owners set in the dashboard, as small pills ("Halal").
export function TagPills({ tags }: { tags: string[] }) {
  return (
    <span className="flex flex-wrap gap-1">
      {tags.map((tag) => <span key={tag} className="rounded-pill bg-green-tint px-2 py-0.5 text-[11px] font-bold whitespace-nowrap text-green-dark capitalize">{tag}</span>)}
    </span>
  );
}
