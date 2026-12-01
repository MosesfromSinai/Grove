"use client";

// Map home (canvas screen 3). Phone: a sticky header (logo, Filters) and a sticky chips row on
// cream, then the map as a rounded card, then "Around campus" in normal page scroll. Only the
// pins, the legend and the locate button sit on the map; a tapped pin shows a compact spot
// card inside the bottom of the card. Desktop: the toolbar above the map card and a 380px list.
// Map is the first page, so it never shows a back button.
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LocateFixed, SlidersHorizontal } from "lucide-react";
import { getDealsNearby } from "@/lib/supabase";
import { Logo } from "@/components/brand/logo";
import { activeFilterCount, filterSpots, groupNearbyBusinesses, NEARBY_RADIUS_M, NO_FILTERS, UCR_CENTER, WALKING_RADIUS_M, type MapBusiness, type MapFilters } from "@/lib/geo/nearby";
import { useLocation } from "@/lib/geo/use-location";
import { FilterPanel, useIsDesktop } from "./filter-panel";
import { NearbyMap } from "./nearby-map";
import { PinDetails } from "./pin-details";
import { QuickChips } from "./quick-chips";
import { SpotCard } from "./spot-card";
import { SpotList } from "./spot-list";

const locationNotes: Partial<Record<string, string>> = {
  locating: "Finding your location…",
  denied: "Location is off. Showing campus. Allow location in your browser settings.",
  unavailable: "Your location is unavailable. Showing campus.",
  timeout: "Location took too long. Showing campus. Try again.",
};
const pill = "rounded-pill bg-surface shadow-card";

export function MapExplorer() {
  const location = useLocation(UCR_CENTER);
  const [filters, setFilters] = useState<MapFilters>(NO_FILTERS);
  const [panelOpen, setPanelOpen] = useState(false);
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

  const spots = filterSpots(result.businesses, filters);
  const selected = spots.find((spot) => spot.id === selectedId) ?? null;
  const count = activeFilterCount(filters);
  const note = locationNotes[location.status];
  const desktop = useIsDesktop();
  const closePanel = useCallback(() => setPanelOpen(false), []);
  const toggle = useCallback((key: keyof MapFilters) => setFilters((previous) => ({ ...previous, [key]: !previous[key] })), []);
  const clearSelection = useCallback(() => setSelectedId(null), []);
  // A pin tap selects it. A list row tap also brings the map card back into view.
  const selectPin = useCallback((id: string) => setSelectedId(id), []);
  const selectRow = useCallback((id: string) => {
    setSelectedId(id);
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, []);
  const viewSpot = useCallback((id: string) => document.getElementById(`spot-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), []);
  // The Filters pill sits in the phone header or the desktop toolbar; only the visible one
  // opens the panel (a bottom sheet on phones, a popover under the pill on desktop).
  const filtersButton = (owns: boolean) => (
    <div className="relative ml-auto shrink-0">
      <button type="button" onClick={() => setPanelOpen(true)} aria-haspopup="dialog" aria-expanded={panelOpen && owns}
        className="flex h-11 items-center gap-2 rounded-pill border border-border-strong bg-surface px-4 text-sm font-semibold whitespace-nowrap text-ink">
        <SlidersHorizontal size={16} className="text-green" aria-hidden="true" />Filters
        {count > 0 && <span className="flex size-5 items-center justify-center rounded-full bg-green text-xs font-extrabold text-white" aria-label={`${count} on`}>{count}</span>}
      </button>
      {panelOpen && owns && <FilterPanel filters={filters} onChange={setFilters} onClose={closePanel} count={count} />}
    </div>
  );

  return (
    <div className="lg:fixed lg:inset-0 lg:top-[72px] lg:overflow-auto lg:bg-student">
      <div className="lg:mx-auto lg:flex lg:h-full lg:min-h-[608px] lg:max-w-[1280px] lg:gap-6 lg:p-6">
        {/* contents on phones, so the sticky tiers stay put for the whole page, list included. */}
        <div className="contents lg:flex lg:min-w-0 lg:flex-1 lg:flex-col lg:gap-3">
          {/* Phone tiers: header (logo, Filters) and chips stay put while the page scrolls. */}
          <div className="sticky top-0 z-20 -mx-4 -mt-[max(16px,env(safe-area-inset-top))] bg-bg-student pt-[env(safe-area-inset-top)] lg:hidden">
            <div className="flex h-14 items-center justify-between gap-3 px-4">
              <Logo compact />
              {filtersButton(!desktop)}
            </div>
            <QuickChips filters={filters} onToggle={toggle} className="pb-2" />
            {note && <p role="status" className="px-4 pb-2 text-xs text-ink-muted">{note}</p>}
          </div>
          {/* Desktop toolbar above the map card. */}
          <div className="hidden items-center gap-2 lg:flex">
            <QuickChips filters={filters} onToggle={toggle} className="flex-1" />
            {filtersButton(desktop)}
          </div>
          {desktop && note && <p role="status" className="text-xs text-ink-muted">{note}</p>}

          {/* As tall as possible while "Around campus" and the top of the first row still show
              above the tab bar on first load: viewport − tiers (108) − gap (8) − tab bar (57)
              − 96, never under 340px. svh (the small viewport) doesn't change when Safari's
              toolbar collapses while scrolling, so the card height (and the map) stays put. */}
          <div className="relative mt-2 h-[max(340px,calc(100svh-269px-env(safe-area-inset-top)-env(safe-area-inset-bottom)))] overflow-hidden rounded-card border border-border shadow-card lg:mt-0 lg:h-auto lg:min-h-0 lg:flex-1">
            <NearbyMap center={location.coordinates} fitKey={fitKey} businesses={spots} selectedId={selected?.id ?? null} onSelect={selectPin} onBackgroundClick={clearSelection} />
            <div className={`absolute right-3 bottom-3 z-10 items-center gap-2 lg:right-4 lg:bottom-4 ${selected ? "hidden lg:flex" : "flex"}`}>
              <span aria-label="Pin colors" className={`${pill} flex items-center gap-2.5 px-3 py-1.5 text-xs font-bold whitespace-nowrap text-ink-muted`}>
                <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-orange" />Deal</span>
                <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-green" />No deal</span>
              </span>
              <button type="button" onClick={() => { location.locate(); setFitKey((value) => value + 1); }} disabled={location.status === "locating"} aria-label="Center on my location"
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-green-dark shadow-card disabled:opacity-60">
                <LocateFixed size={20} aria-hidden="true" />
              </button>
            </div>
            {selected && !desktop && <SpotCard spot={selected} onClose={clearSelection} onViewSpot={() => viewSpot(selected.id)} className="absolute inset-x-3 bottom-3 z-10" />}
          </div>
        </div>

        <section aria-label="Nearby places" aria-busy={result.loading} className="mt-4 lg:mt-0 lg:flex lg:h-full lg:w-[380px] lg:shrink-0 lg:flex-col lg:rounded-card lg:bg-surface lg:shadow-card">
          <div className="flex items-baseline justify-between gap-3 lg:px-5 lg:pt-5">
            <h2 className="text-lg whitespace-nowrap">Around {located ? "you" : "campus"} <span className="font-sans text-sm font-semibold text-ink-muted">· {result.loading ? "…" : `${spots.length} spots`}</span></h2>
            {located && <button type="button" onClick={location.useCampus} className="min-h-11 text-sm font-bold whitespace-nowrap text-green-dark">Use campus</button>}
          </div>
          <div className="mt-3 rounded-card bg-surface px-4 py-1 shadow-card lg:mt-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:rounded-none lg:px-5 lg:pb-4 lg:shadow-none">
            {selected && desktop ? (
              <div className="py-3"><PinDetails business={selected} onClose={clearSelection} /></div>
            ) : result.error ? (
              <div role="alert" className="py-4">
                <p>We couldn&apos;t load nearby places.</p>
                <button type="button" onClick={() => setRetry((value) => value + 1)} className="mt-1 min-h-11 font-bold text-green-dark underline">Try again</button>
              </div>
            ) : !result.loading && spots.length === 0 ? (
              <div className="py-4">
                <p className="text-ink-muted">No spots match right now. Try fewer filters.</p>
                <button type="button" onClick={() => setFilters(NO_FILTERS)} className="mt-1 min-h-11 font-bold text-green-dark underline">Clear filters</button>
              </div>
            ) : (
              <SpotList spots={spots} onSelect={selectRow} selectedId={selected?.id ?? null} />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
