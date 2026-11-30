"use client";

// Every map filter as checkboxes: a bottom sheet on phones, a popover under the Filters pill
// on desktop. Edits apply straight away (the quick chips share the same state); Show results
// closes the panel and Clear turns everything off.
import { useEffect, useRef } from "react";
import { NO_FILTERS, type MapFilters } from "@/lib/geo/nearby";

const options: { key: keyof MapFilters; label: string; hint?: string }[] = [
  { key: "openNow", label: "Open now" },
  { key: "hasDeals", label: "Has deals", hint: "A Grove deal is live right now" },
  { key: "walking", label: "Walking distance", hint: "Within about half a mile" },
  { key: "trucks", label: "Food trucks" },
  { key: "halal", label: "Halal" },
  { key: "vegetarian", label: "Vegetarian" },
  { key: "vegan", label: "Vegan" },
];

type Props = { filters: MapFilters; onChange: (next: MapFilters) => void; onClose: () => void; count: number };

export function FilterPanel({ filters, onChange, onClose, count }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panel.current?.focus();
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  return null; // panel markup follows
}
