"use client";

// "Around campus" bottom sheet with three snap points: peek (about 22% of the screen), half
// and full. Drag the handle or tap the header to move it. The map stays draggable above it,
// and the list only scrolls at full. On desktop it is a plain card (no snapping).
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type Snap = "peek" | "half" | "full";
const NAV = 57; // bottom tab bar height

function heights(): Record<Snap, number> {
  const h = typeof window === "undefined" ? 844 : window.innerHeight;
  return { peek: Math.round(h * 0.22), half: Math.round(h * 0.5), full: h - NAV - 16 };
}

type Props = { snap: Snap; onSnap: (snap: Snap) => void; onHeight: (px: number) => void; header: ReactNode; children: ReactNode; busy?: boolean };

export function PlacesSheet({ snap, onSnap, onHeight, header, children, busy }: Props) {
  const [sizes, setSizes] = useState(heights);
  const [drag, setDrag] = useState<number | null>(null);
  const start = useRef<{ y: number; h: number; moved: boolean } | null>(null);
  const height = drag ?? sizes[snap];

  useEffect(() => {
    const resize = () => setSizes(heights());
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  useEffect(() => { onHeight(height); }, [height, onHeight]);

  const settle = useCallback((h: number) => {
    const order: Snap[] = ["peek", "half", "full"];
    onSnap(order.reduce((best, s) => (Math.abs(sizes[s] - h) < Math.abs(sizes[best] - h) ? s : best), "peek"));
  }, [onSnap, sizes]);

  const handle = {
    onPointerDown(e: React.PointerEvent) {
      if (window.matchMedia("(min-width: 1024px)").matches) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current = { y: e.clientY, h: sizes[snap], moved: false };
    },
    onPointerMove(e: React.PointerEvent) {
      const s = start.current;
      if (!s) return;
      const dy = s.y - e.clientY;
      if (Math.abs(dy) > 6) s.moved = true;
      if (s.moved) setDrag(Math.min(sizes.full, Math.max(sizes.peek * 0.7, s.h + dy)));
    },
    onPointerUp() {
      const s = start.current;
      start.current = null;
      if (!s) return;
      if (s.moved && drag !== null) settle(drag);
      else onSnap(snap === "peek" ? "half" : snap === "half" ? "full" : "peek"); // a tap steps through
      setDrag(null);
    },
    onPointerCancel() { start.current = null; setDrag(null); },
  };

  return (
    <aside aria-label="Nearby places" aria-busy={busy} style={{ "--sheet": `${height}px` } as CSSProperties}
      className={`absolute inset-x-0 bottom-[calc(57px+env(safe-area-inset-bottom))] z-20 flex h-(--sheet) flex-col rounded-t-card bg-surface shadow-[0_-4px_20px_rgba(26,32,25,0.12)] lg:static lg:h-full lg:w-[380px] lg:shrink-0 lg:rounded-card lg:shadow-card ${drag === null ? "transition-[height] duration-200 ease-out motion-reduce:transition-none" : ""}`}>
      <div {...handle} className="shrink-0 cursor-grab touch-none px-5 pt-2 pb-2 select-none lg:cursor-auto lg:pt-5 lg:touch-auto">
        <button type="button" onClick={(e) => { if (e.detail === 0) onSnap(snap === "peek" ? "half" : snap === "half" ? "full" : "peek"); /* keyboard; pointer taps are handled above */ }} aria-label={`Places list, ${snap === "full" ? "expanded" : snap === "half" ? "half open" : "collapsed"}. Tap to resize.`}
          className="mx-auto mb-2 flex h-4 w-16 items-center justify-center lg:hidden">
          <span className="h-1 w-10 rounded-pill bg-border-strong" aria-hidden="true" />
        </button>
        {header}
      </div>
      <div className={`min-h-0 flex-1 px-5 pb-4 ${snap === "full" ? "overflow-y-auto overscroll-contain" : "overflow-hidden"} lg:overflow-y-auto`}>{children}</div>
    </aside>
  );
}
