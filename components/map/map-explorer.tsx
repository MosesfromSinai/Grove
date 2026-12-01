"use client";

// Map home (canvas screen 3). Phone: the map fills the screen between the top and the tab bar,
// with the logo pill, a Filters pill and one row of quick chips on top, the legend and locate
// button above the draggable "Around campus" sheet. Desktop: the map card and a 380px list card.
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LocateFixed, SlidersHorizontal } from "lucide-react";
import { getDealsNearby } from "@/lib/supabase";
import { Logo } from "@/components/brand/logo";
import { BackButton } from "@/components/student/back-button";
import { activeFilterCount, filterSpots, groupNearbyBusinesses, NEARBY_RADIUS_M, NO_FILTERS, UCR_CENTER, WALKING_RADIUS_M, type MapBusiness, type MapFilters } from "@/lib/geo/nearby";
import { useLocation } from "@/lib/geo/use-location";
import { FilterPanel, useIsDesktop } from "./filter-panel";
import { QuickChips } from "./quick-chips";
import { NearbyMap } from "./nearby-map";
import { PinDetails } from "./pin-details";
import { PlacesSheet, type Snap } from "./places-sheet";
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
  const [snap, setSnap] = useState<Snap>(() => (params?.get("spot") ? "half" : "peek"));
  const [sheetPx, setSheetPx] = useState(0);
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
  const select = useCallback((id: string) => { setSelectedId(id); setSnap("half"); }, []);
  const closePanel = useCallback(() => setPanelOpen(false), []);
  const toggle = useCallback((key: keyof MapFilters) => setFilters((previous) => ({ ...previous, [key]: !previous[key] })), []);
  const desktop = useIsDesktop();
  // The Filters pill sits in the phone overlay or the desktop toolbar; only the visible one
  // opens the panel (a bottom sheet on phones, a popover under the pill on desktop).
  const filtersButton = (owns: boolean) => (
    <div className="pointer-events-auto relative ml-auto shrink-0">
      <button type="button" onClick={() => setPanelOpen(true)} aria-haspopup="dialog" aria-expanded={panelOpen && owns}
        className={`${pill} flex h-11 items-center gap-2 px-4 text-sm font-semibold whitespace-nowrap text-ink`}>
        <SlidersHorizontal size={16} className="text-green" aria-hidden="true" />Filters
        {count > 0 && <span className="flex size-5 items-center justify-center rounded-full bg-green text-xs font-extrabold text-white" aria-label={`${count} on`}>{count}</span>}
      </button>
      {panelOpen && owns && <FilterPanel filters={filters} onChange={setFilters} onClose={closePanel} count={count} />}
    </div>
  );

  return (
    <div style={{ "--grove-sheet": `${sheetPx}px` } as React.CSSProperties} className="fixed inset-0 z-0 overflow-hidden bg-student lg:top-[72px] lg:overflow-auto">
      {/* Desktop: a 1280px container with the map card on the left and a 380px list card. */}
      <div className="h-full lg:mx-auto lg:flex lg:min-h-[608px] lg:max-w-[1280px] lg:gap-6 lg:p-6">
        <div className="contents lg:flex lg:min-w-0 lg:flex-1 lg:flex-col lg:gap-3">
        <div className="hidden items-center gap-2 lg:flex">
          <BackButton onlyWithHistory />
          <QuickChips filters={filters} onToggle={toggle} className="flex-1" />
          {filtersButton(desktop)}
        </div>
        <div className="absolute inset-x-0 top-0 bottom-[calc(57px+env(safe-area-inset-bottom))] lg:relative lg:inset-auto lg:min-h-0 lg:flex-1 lg:overflow-hidden lg:rounded-card lg:border lg:border-border lg:shadow-card">
          <NearbyMap center={location.coordinates} fitKey={fitKey} businesses={spots} selectedId={selected?.id ?? null} onSelect={select} />

          {/* Phone: logo and Filters on top, quick chips below. Desktop uses the toolbar above. */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col gap-2.5 pt-[max(12px,env(safe-area-inset-top))] lg:inset-x-4 lg:top-4 lg:pt-0">
            <div className="flex items-center justify-between gap-2 px-4 lg:hidden">
              {/* Map is home: back shows only when there's somewhere inside Grove to return to. */}
              <BackButton onlyWithHistory className="pointer-events-auto" />
              <span className={`${pill} pointer-events-auto mr-auto flex h-11 items-center pr-3.5 pl-1.5`}><Logo compact /></span>
              {filtersButton(!desktop)}
            </div>
            <QuickChips filters={filters} onToggle={toggle} className="pointer-events-auto lg:hidden" />
            {note && <p role="status" className={`${pill} mx-4 self-start px-3 py-1.5 text-xs text-ink-muted lg:mx-0`}>{note}</p>}
          </div>

          <div className="absolute right-4 bottom-[calc(var(--grove-sheet)+36px)] z-10 flex items-center gap-2 lg:bottom-8">
            <span aria-label="Pin colors" className={`${pill} flex items-center gap-2.5 px-3 py-1.5 text-xs font-bold whitespace-nowrap text-ink-muted`}>
              <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-orange" />Deal</span>
              <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-green" />No deal</span>
            </span>
            <button type="button" onClick={() => { location.locate(); setFitKey((value) => value + 1); }} disabled={location.status === "locating"} aria-label="Center on my location"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-green-dark shadow-card disabled:opacity-60">
              <LocateFixed size={20} aria-hidden="true" />
            </button>
          </div>
        </div>

        </div>

        <PlacesSheet snap={snap} onSnap={setSnap} onHeight={setSheetPx} busy={result.loading}
          header={
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-lg whitespace-nowrap">Around {located ? "you" : "campus"} <span className="font-sans text-sm font-semibold text-ink-muted">· {result.loading ? "…" : `${spots.length} spots`}</span></h2>
              {located && <button type="button" onClick={location.useCampus} className="min-h-11 text-sm font-bold whitespace-nowrap text-green-dark">Use campus</button>}
            </div>
          }>
          {selected ? (
            <PinDetails business={selected} onClose={() => setSelectedId(null)} />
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
            <SpotList spots={spots} onSelect={select} />
          )}
        </PlacesSheet>
      </div>
    </div>
  );
}
