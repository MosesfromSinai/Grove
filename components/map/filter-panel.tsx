"use client";

// Every map filter as checkboxes: a bottom sheet on phones, a popover under the Filters pill
// on desktop. Edits apply straight away (the quick chips share the same state); Show results
// closes the panel and Clear turns everything off.
import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { NO_FILTERS, type MapFilters } from "@/lib/geo/nearby";
import { BackButton } from "@/components/student/back-button";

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

const DESKTOP = "(min-width: 1024px)";
const subscribe = (change: () => void) => {
  const media = window.matchMedia(DESKTOP);
  media.addEventListener?.("change", change); // older Safari and test stubs may lack it
  return () => media.removeEventListener?.("change", change);
};

export function useIsDesktop(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(DESKTOP).matches, () => false);
}

export function FilterPanel({ filters, onChange, onClose, count }: Props) {
  // Desktop: a popover anchored under the pill. Phone: a bottom sheet portaled to <body> so it
  // sits above the places sheet and the tab bar instead of inside the map's overlay layer.
  const desktop = useIsDesktop();
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panel.current?.focus();
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  const panelMarkup = (
    <>
      <div className="fixed inset-0 z-40 bg-ink/40 lg:bg-transparent" aria-hidden="true" onClick={onClose} />
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="filters-h" tabIndex={-1}
        className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-t-[28px] bg-surface pb-[calc(16px+env(safe-area-inset-bottom))] shadow-card outline-none lg:absolute lg:inset-x-auto lg:top-14 lg:right-0 lg:bottom-auto lg:w-80 lg:rounded-card lg:pb-4">
        <div className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-pill bg-border-strong lg:hidden" aria-hidden="true" />
        <div className="flex items-center gap-3 px-4 pt-3 pb-1">
          <BackButton label="Close filters" onBack={onClose} className="shadow-none ring-1 ring-border" />
          <h2 id="filters-h" className="text-xl">Filters</h2>
        </div>
        <ul className="min-h-0 overflow-y-auto px-2">
          {options.map(({ key, label, hint }) => (
            <li key={key}>
              <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 hover:bg-bg-student">
                <input type="checkbox" checked={filters[key]} onChange={(e) => onChange({ ...filters, [key]: e.target.checked })} className="size-5 shrink-0 accent-green" />
                <span className="flex flex-col">
                  <span className="font-bold">{label}</span>
                  {hint && <span className="text-xs text-ink-muted">{hint}</span>}
                </span>
              </label>
            </li>
          ))}
        </ul>
        <div className="flex gap-3 px-5 pt-3">
          <button type="button" onClick={() => onChange(NO_FILTERS)} disabled={count === 0}
            className="flex min-h-12 flex-1 items-center justify-center rounded-button border-[1.5px] border-border-strong font-bold text-ink disabled:opacity-50">Clear</button>
          <button type="button" onClick={onClose} className="flex min-h-12 flex-[2] items-center justify-center rounded-button bg-green font-extrabold text-white">Show results</button>
        </div>
      </div>
    </>
  );
  return desktop ? panelMarkup : createPortal(panelMarkup, document.body);
}
