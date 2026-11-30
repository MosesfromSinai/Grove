"use client";

// Map home (canvas screen 3): the map fills the screen; logo, "Near campus", filter chips,
// legend and locate button float over it. The bottom sheet (a right panel on desktop) shows
// the selected spot or the "Around campus" list.
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LocateFixed, MapPin } from "lucide-react";
import { getDealsNearby } from "@/lib/supabase";
import { Logo } from "@/components/brand/logo";
import { groupNearbyBusinesses, NEARBY_RADIUS_M, UCR_CENTER, WALKING_RADIUS_M, type MapBusiness } from "@/lib/geo/nearby";
import { useLocation } from "@/lib/geo/use-location";
import { NearbyMap } from "./nearby-map";
import { PinDetails } from "./pin-details";
import { SpotList } from "./spot-list";

const locationNotes: Partial<Record<string, string>> = {
  locating: "Finding your location…",
  denied: "Location is off. Showing campus. Allow location in your browser settings.",
  unavailable: "Your location is unavailable. Showing campus.",
  timeout: "Location took too long. Showing campus. Try again.",
};
const chips = [
  { key: "openNow", label: "Open now" },
  { key: "hasDeals", label: "Has deals" },
  { key: "walking", label: "Walking distance" },
] as const;
const pill = "rounded-pill bg-surface shadow-card";

export function MapExplorer() {
  const location = useLocation(UCR_CENTER);
  const [filters, setFilters] = useState({ openNow: false, hasDeals: false, walking: false });
  const [result, setResult] = useState<{ businesses: MapBusiness[]; loading: boolean; error: boolean }>({ businesses: [], loading: true, error: false });
  const [retry, setRetry] = useState(0);
  const [fitKey, setFitKey] = useState(0);
  // A spot row on the empty Deals feed links here with ?spot=<business id>.
  const params = useSearchParams();
  const [selectedId, setSelectedId] = useState<string | null>(() => params?.get("spot") ?? null);
  const radiusM = filters.walking ? WALKING_RADIUS_M : NEARBY_RADIUS_M;
  const { lat, lng } = location.coordinates;
  const located = location.status === "located";

  useEffect(() => {
    let cancelled = false;
    async function load() {
      // Keep the current pins while the next query is in flight so keyed markers keep focus.
      setResult((previous) => ({ ...previous, loading: true, error: false }));
      try {
        const rows = await getDealsNearby({ lat, lng, radiusM, openNow: filters.openNow, hasDeals: filters.hasDeals });
        if (!cancelled) setResult({ businesses: groupNearbyBusinesses(rows), loading: false, error: false });
      } catch {
        if (!cancelled) setResult({ businesses: [], loading: false, error: true });
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [lat, lng, radiusM, filters.openNow, filters.hasDeals, retry]);

  const selected = result.businesses.find((business) => business.id === selectedId) ?? null;
  const note = locationNotes[location.status];

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-student lg:top-[72px] lg:overflow-auto">
      {/* Desktop: a 1280px container with the map card on the left and a 380px list card. */}
      <div className="h-full lg:mx-auto lg:flex lg:min-h-[608px] lg:max-w-[1280px] lg:gap-6 lg:p-6">
      <div className="absolute inset-0 lg:relative lg:min-w-0 lg:flex-1 lg:overflow-hidden lg:rounded-card lg:border lg:border-border lg:shadow-card">
        <NearbyMap center={location.coordinates} fitKey={fitKey} businesses={result.businesses} selectedId={selected?.id ?? null} onSelect={setSelectedId} />
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col gap-2.5 px-4 pt-[max(12px,env(safe-area-inset-top))] lg:inset-4 lg:p-0">
          <div className="flex items-center justify-between gap-2 lg:absolute lg:top-0 lg:right-0">
            <span className={`${pill} pointer-events-auto py-1.5 pr-4 pl-1.5 lg:hidden`}><Logo /></span>
            {located ? (
              <button type="button" onClick={location.useCampus} aria-label="Near you. Back to campus"
                className={`${pill} pointer-events-auto flex min-h-11 items-center gap-1.5 px-4 text-sm font-bold whitespace-nowrap text-ink`}>
                <MapPin size={16} className="text-green" aria-hidden="true" />Near you
              </button>
            ) : (
              <span className={`${pill} flex min-h-11 items-center gap-1.5 px-4 text-sm font-bold whitespace-nowrap text-ink`}>
                <MapPin size={16} className="text-green" aria-hidden="true" />Near campus
              </span>
            )}
          </div>
          <div role="group" aria-label="Filter places" className="pointer-events-auto -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:mr-44 lg:self-start lg:px-0">
            {chips.map(({ key, label }) => (
              <button key={key} type="button" aria-pressed={filters[key]}
                onClick={() => setFilters((previous) => ({ ...previous, [key]: !previous[key] }))}
                className={`flex min-h-11 shrink-0 items-center rounded-pill border px-4 text-sm font-bold whitespace-nowrap shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 ${filters[key] ? "border-green bg-green text-white" : "border-border bg-surface text-ink"}`}>
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col items-start gap-2">
              <span aria-label="Pin colors" className={`${pill} flex items-center gap-3 px-3 py-1.5 text-xs font-bold whitespace-nowrap text-ink-muted`}>
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-orange" />Deal today</span>
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-green" />No deal</span>
              </span>
              <p role="status" className={note ? `${pill} max-w-64 px-3 py-1.5 text-xs text-ink-muted` : "sr-only"}>{note ?? ""}</p>
            </div>
            <button type="button" onClick={() => { location.locate(); setFitKey((value) => value + 1); }} disabled={location.status === "locating"} aria-label="Center on my location"
              className="pointer-events-auto flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-green-dark shadow-card disabled:opacity-60 lg:absolute lg:right-0 lg:bottom-8">
              <LocateFixed size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <aside aria-label="Nearby places" aria-busy={result.loading}
        className="absolute inset-x-0 bottom-[calc(57px+env(safe-area-inset-bottom))] z-20 max-h-[46dvh] overflow-y-auto rounded-t-card bg-surface px-5 pt-2 pb-4 shadow-card lg:static lg:h-full lg:max-h-none lg:w-[380px] lg:shrink-0 lg:rounded-card lg:pt-5">
        <div className="mx-auto mb-3 h-1 w-10 rounded-pill bg-border-strong lg:hidden" aria-hidden="true" />
        {selected ? (
          <PinDetails business={selected} onClose={() => setSelectedId(null)} />
        ) : (
          <section aria-labelledby="around-h">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="around-h" className="text-xl whitespace-nowrap">Around {located ? "you" : "campus"}</h2>
              <p className="text-sm whitespace-nowrap text-ink-muted">{result.loading ? "Finding spots…" : `${result.businesses.length} spots`}</p>
            </div>
            {result.error ? (
              <div role="alert" className="py-4">
                <p>We couldn&apos;t load nearby places.</p>
                <button type="button" onClick={() => setRetry((value) => value + 1)} className="mt-1 min-h-11 font-bold text-green-dark underline">Try again</button>
              </div>
            ) : !result.loading && result.businesses.length === 0 ? (
              <div className="py-4">
                <p className="text-ink-muted">No spots match right now. Try fewer filters.</p>
                <button type="button" onClick={() => setFilters({ openNow: false, hasDeals: false, walking: false })} className="mt-1 min-h-11 font-bold text-green-dark underline">Clear filters</button>
              </div>
            ) : (
              <SpotList spots={result.businesses} onSelect={setSelectedId} />
            )}
          </section>
        )}
      </aside>
      </div>
    </div>
  );
}
