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

  return null; // layout follows
}
