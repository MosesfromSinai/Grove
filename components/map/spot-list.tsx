"use client";

// "Around campus": one spot per row, never a grid on a phone. The name can wrap;
// distance and status never do. Used by the map sheet and the empty Deals feed.
import Link from "next/link";
import { SpotTile } from "@/components/brand/spot-tile";
import { formatDistance, type MapBusiness } from "@/lib/geo/nearby";
import { StatusPill } from "./status-pill";

type Props = { spots: MapBusiness[]; onSelect?: (id: string) => void; hrefFor?: (spot: MapBusiness) => string };

export function SpotList({ spots, onSelect, hrefFor }: Props) {
  return (
    <ul className="flex flex-col divide-y divide-border-soft">
      {spots.map((spot) => {
        const body = (
          <>
            <SpotTile name={spot.name} truck={spot.isTruck} />
            <span className="flex min-w-0 grow flex-col gap-0.5">
              <span className="font-extrabold [overflow-wrap:anywhere]">{spot.name}</span>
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
        const row = "flex min-h-16 w-full items-center gap-3 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green";
        return (
          <li key={spot.id}>
            {hrefFor ? <Link href={hrefFor(spot)} className={row}>{body}</Link>
              : <button type="button" onClick={() => onSelect?.(spot.id)} className={row}>{body}</button>}
          </li>
        );
      })}
    </ul>
  );
}
