"use client";

// One row of compact quick filter chips (36px, 1px outline + 13px padding = a 14px inset) that
// fits at 390pt and swipes sideways on narrower phones; it never wraps. 16px of padding at both
// ends (also when scrolled to the end), a cream fade on the right while more chips are
// off-screen, and touch-action pan-x with events stopped so swiping it never drags the map.
import { useCallback, useEffect, useRef, useState } from "react";
import type { MapFilters } from "@/lib/geo/nearby";

const chips = [
  { key: "openNow", label: "Open now" },
  { key: "hasDeals", label: "Has deals" },
  { key: "halal", label: "Halal" },
  { key: "vegetarian", label: "Vegetarian" },
] as const;

type Props = { filters: MapFilters; onToggle: (key: keyof MapFilters) => void; className?: string };

export function QuickChips({ filters, onToggle, className = "" }: Props) {
  const row = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const measure = useCallback(() => {
    const el = row.current;
    if (el) setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);
  // Re-measure whenever the row or its chips change size (rotation, web fonts loading in), so
  // the fade only ever shows while chips are actually off-screen.
  useEffect(() => {
    measure();
    if (typeof ResizeObserver === "undefined") return; // very old browsers and test DOMs
    const observer = new ResizeObserver(measure);
    if (row.current) observer.observe(row.current);
    if (content.current) observer.observe(content.current);
    return () => observer.disconnect();
  }, [measure]);
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();

  return (
    <div className={`relative min-w-0 ${className}`}>
      <div ref={row} role="group" aria-label="Quick filters" onScroll={measure} onTouchStart={stop} onTouchMove={stop} onPointerDown={stop}
        className="touch-pan-x scroll-px-4 overflow-x-auto overscroll-x-contain [scrollbar-width:none] lg:scroll-px-0 [&::-webkit-scrollbar]:hidden">
        <div ref={content} className="flex w-max gap-1.5 px-4 py-1 lg:px-0">
          {chips.map(({ key, label }) => (
            <button key={key} type="button" aria-pressed={filters[key]} onClick={() => onToggle(key)}
              className={`flex h-9 shrink-0 items-center rounded-pill border px-[13px] text-sm font-semibold tracking-[-0.01em] whitespace-nowrap ${filters[key] ? "border-green bg-green text-white" : "border-border-strong bg-surface text-ink"}`}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <span aria-hidden="true" className={`pointer-events-none absolute inset-y-0 right-0 w-12 bg-linear-to-l from-bg-student to-transparent transition-opacity ${more ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}
