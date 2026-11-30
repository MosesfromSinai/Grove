import type { BusinessTag, DealCard } from "@/lib/supabase/types";

export type Coordinates = { lat: number; lng: number };
export const UCR_CENTER: Coordinates = { lat: 33.9737, lng: -117.3281 };
export type MapBusiness = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  distanceM: number;
  openNow: boolean;
  isTruck: boolean;
  tags: BusinessTag[];
  deals: Extract<DealCard, { has_deal: true }>[];
};

export const NEARBY_RADIUS_M = 3_000;
// Straight-line proximity, not a walking route or an estimated travel time.
export const WALKING_RADIUS_M = 800;

export function groupNearbyBusinesses(rows: DealCard[]): MapBusiness[] {
  const businesses = new Map<string, MapBusiness>();
  for (const row of rows) {
    if (isTestBusiness(row.business_name)) continue;
    let business = businesses.get(row.business_id);
    if (!business) {
      business = {
        id: row.business_id,
        name: row.business_name,
        lat: row.lat,
        lng: row.lng,
        distanceM: row.distance_m,
        openNow: row.open_now,
        isTruck: row.is_truck,
        tags: row.tags ?? [],
        deals: [],
      };
      businesses.set(row.business_id, business);
    }
    if (row.has_deal) business.deals.push(row);
  }
  return [...businesses.values()].sort((a, b) => a.distanceM - b.distanceM);
}

// Miles with one decimal, like the canvas ("0.5 mi").
export function formatDistance(metres: number): string {
  return `${Math.max(0.1, metres / 1_609.34).toFixed(1)} mi`;
}

// Test businesses ("[test] ...") stay out of the student map, deals and spot lists.
export function isTestBusiness(name: string): boolean {
  return name.trim().toLowerCase().startsWith("[test]");
}

// Two-letter monogram for spot tiles: "Orange Peel Tacos" -> "OP".
export function monogram(name: string): string {
  const words = name.replace(/['’]/g, "").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? words[0]?.[1] ?? "")).toUpperCase() || "?";
}

// Map filters. Open now, Has deals and Walking distance go to deals_nearby; Food trucks and the
// dietary tags filter the returned spots here.
export type MapFilters = { openNow: boolean; hasDeals: boolean; walking: boolean; trucks: boolean; halal: boolean; vegetarian: boolean; vegan: boolean };
export const NO_FILTERS: MapFilters = { openNow: false, hasDeals: false, walking: false, trucks: false, halal: false, vegetarian: false, vegan: false };

export function filterSpots(spots: MapBusiness[], filters: MapFilters): MapBusiness[] {
  const tags = (["halal", "vegetarian", "vegan"] as const).filter((tag) => filters[tag]);
  return spots.filter((spot) => (!filters.trucks || spot.isTruck) && tags.every((tag) => spot.tags.includes(tag)));
}

export function activeFilterCount(filters: MapFilters): number {
  return Object.values(filters).filter(Boolean).length;
}
