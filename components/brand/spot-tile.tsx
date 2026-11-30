import { monogram } from "@/lib/geo/nearby";

// 44px peach tile with the spot's two-letter monogram (canvas screens 3 and 9).
// Food trucks get a small truck badge in the corner.
export function SpotTile({ name, truck = false }: { name: string; truck?: boolean }) {
  return (
    <span className="relative flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-peach font-heading text-sm font-extrabold text-brown" aria-hidden="true">
      {monogram(name)}
      {truck && (
        <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full border-2 border-surface bg-green text-surface">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></svg>
        </span>
      )}
    </span>
  );
}
