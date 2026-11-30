"use client";

// Map home (canvas screen 3). Phone: the map fills the screen between the top and the tab bar,
// with the logo pill, a Filters pill and one row of quick chips on top, the legend and locate
// button above the draggable "Around campus" sheet. Desktop: the map card and a 380px list card.
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LocateFixed, SlidersHorizontal } from "lucide-react";
import { getDealsNearby } from "@/lib/supabase";
import { Logo } from "@/components/brand/logo";
import { activeFilterCount, filterSpots, groupNearbyBusinesses, NEARBY_RADIUS_M, NO_FILTERS, UCR_CENTER, WALKING_RADIUS_M, type MapBusiness, type MapFilters } from "@/lib/geo/nearby";
import { useLocation } from "@/lib/geo/use-location";
import { FilterPanel } from "./filter-panel";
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
const quickChips = [
  { key: "openNow", label: "Open now" },
  { key: "hasDeals", label: "Has deals" },
  { key: "halal", label: "Halal" },
  { key: "vegetarian", label: "Vegetarian" },
] as const;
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

  return null; // layout follows
}
