"use client";

// "Around campus" bottom sheet with three snap points, like Apple Maps: peek (about 22% of the
// screen), half and full. Drag anywhere on it to move it, following the finger, with momentum.
// The list scrolls natively at half and full once it's scrolled; at its top, swipes move the
// sheet (up expands, down collapses), and any swipe at peek moves the sheet. The map stays draggable above it.
// On desktop it is a plain card (no snapping).
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type Snap = "peek" | "half" | "full";
const ORDER: Snap[] = ["peek", "half", "full"];
const NAV = 57; // bottom tab bar height

function heights(): Record<Snap, number> {
  const h = typeof window === "undefined" ? 844 : window.innerHeight;
  return { peek: Math.round(h * 0.22), half: Math.round(h * 0.5), full: h - NAV - 16 };
}

// Where a released drag settles: project the height forward by the finger's speed, then pick
// the nearest snap. A quick flick always moves at least one snap in its direction.
export function settleSnap(sizes: Record<Snap, number>, height: number, velocity: number, from: Snap): Snap {
  const projected = height + velocity * 180; // px per ms, upward positive
  let best = ORDER.reduce((a, s) => (Math.abs(sizes[s] - projected) < Math.abs(sizes[a] - projected) ? s : a), "peek" as Snap);
  const i = ORDER.indexOf(from);
  if (best === from && Math.abs(velocity) > 0.5) best = ORDER[Math.min(2, Math.max(0, i + Math.sign(velocity)))];
  return best;
}

type Props = { snap: Snap; onSnap: (snap: Snap) => void; onHeight: (px: number) => void; header: ReactNode; children: ReactNode; busy?: boolean };
type Gesture = { y: number; h: number; mode: "undecided" | "sheet" | "scroll"; fromList: boolean; last: { y: number; t: number }[] };

export function PlacesSheet({ snap, onSnap, onHeight, header, children, busy }: Props) {
  const [sizes, setSizes] = useState(heights);
  const [drag, setDrag] = useState<number | null>(null);
  const sheet = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const dragging = useRef<number | null>(null); // the live drag height, for the touchend handler
  const live = useRef({ snap, sizes, onSnap });
  const height = drag ?? sizes[snap];

  useEffect(() => { live.current = { snap, sizes, onSnap }; }, [snap, sizes, onSnap]);
  useEffect(() => {
    const resize = () => setSizes(heights());
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  useEffect(() => { onHeight(height); }, [height, onHeight]);
  // Collapsing to peek returns the list to its top, so the first rows show.
  useEffect(() => { if (snap === "peek" && list.current) list.current.scrollTop = 0; }, [snap]);

  const step = useCallback(() => {
    const { snap: s, onSnap: set } = live.current;
    set(s === "peek" ? "half" : s === "half" ? "full" : "peek");
  }, []);

  // Native, non-passive touch listeners: React's touch handlers are passive, so they can't stop
  // iOS from scrolling the list or the page while the sheet itself is being dragged.
  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    const desktop = () => window.matchMedia("(min-width: 1024px)").matches;
    function start(e: TouchEvent) {
      if (desktop() || e.touches.length !== 1) return;
      const fromList = !!list.current?.contains(e.target as Node);
      // Taps on header buttons ("Use campus") stay taps instead of resizing the sheet.
      if (!fromList && (e.target as Element).closest("button:not([data-handle]), a")) return;
      const y = e.touches[0].clientY;
      gesture.current = { y, h: live.current.sizes[live.current.snap], mode: fromList ? "undecided" : "sheet", fromList, last: [{ y, t: e.timeStamp }] };
    }
    function move(e: TouchEvent) {
      const g = gesture.current;
      if (!g) return;
      const y = e.touches[0].clientY;
      const dy = y - g.y; // positive: finger moving down
      if (g.mode === "undecided" && Math.abs(dy) > 6) {
        const atTop = (list.current?.scrollTop ?? 0) <= 0;
        // Like Apple Maps: at peek every swipe moves the sheet; with the list at its top, a
        // downward swipe collapses it and an upward swipe at half expands it to full. Anything
        // else (the list scrolled, or full and swiping up) scrolls the list natively.
        const s = live.current.snap;
        g.mode = s === "peek" || (atTop && (dy > 0 || s === "half")) ? "sheet" : "scroll";
      }
      if (g.mode !== "sheet") return;
      if (e.cancelable) e.preventDefault();
      g.last = [...g.last.slice(-4), { y, t: e.timeStamp }];
      const { sizes: sz } = live.current;
      dragging.current = Math.min(sz.full, Math.max(sz.peek * 0.7, g.h - dy));
      setDrag(dragging.current);
    }
    function end() {
      const g = gesture.current;
      gesture.current = null;
      if (!g || g.mode !== "sheet") return;
      const first = g.last[0], latest = g.last[g.last.length - 1];
      const velocity = latest.t > first.t ? (first.y - latest.y) / (latest.t - first.t) : 0;
      const current = dragging.current;
      dragging.current = null;
      setDrag(null);
      if (current === null) { if (!g.fromList) step(); return; } // a tap on the handle or header
      const { sizes: sz, snap: from, onSnap: set } = live.current;
      set(settleSnap(sz, current, velocity, from));
    }
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
    };
  }, [step]);

  // Mouse users on a narrow window can still drag the handle.
  const mouse = {
    onPointerDown(e: React.PointerEvent) {
      if (e.pointerType !== "mouse" || window.matchMedia("(min-width: 1024px)").matches) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      gesture.current = { y: e.clientY, h: sizes[snap], mode: "sheet", fromList: false, last: [{ y: e.clientY, t: e.timeStamp }] };
    },
    onPointerMove(e: React.PointerEvent) {
      const g = gesture.current;
      if (e.pointerType !== "mouse" || !g) return;
      g.last = [...g.last.slice(-4), { y: e.clientY, t: e.timeStamp }];
      dragging.current = Math.min(sizes.full, Math.max(sizes.peek * 0.7, g.h - (e.clientY - g.y)));
      setDrag(dragging.current);
    },
    onPointerUp(e: React.PointerEvent) {
      if (e.pointerType !== "mouse" || !gesture.current) return;
      const current = dragging.current;
      gesture.current = null;
      dragging.current = null;
      setDrag(null);
      if (current === null) step();
      else onSnap(settleSnap(sizes, current, 0, snap));
    },
  };

  const scrolls = snap !== "peek";
  return (
    <aside ref={sheet} aria-label="Nearby places" aria-busy={busy} style={{ "--sheet": `${height}px` } as CSSProperties}
      className={`absolute inset-x-0 bottom-[calc(57px+env(safe-area-inset-bottom))] z-20 flex h-(--sheet) flex-col overscroll-contain rounded-t-card bg-surface shadow-[0_-4px_20px_rgba(26,32,25,0.12)] lg:static lg:h-full lg:w-[380px] lg:shrink-0 lg:rounded-card lg:shadow-card ${drag === null ? "transition-[height] duration-300 ease-[cubic-bezier(0.2,0.9,0.3,1)] motion-reduce:transition-none" : ""}`}>
      <div {...mouse} className="shrink-0 cursor-grab touch-none px-5 pt-2 pb-2 select-none lg:cursor-auto lg:pt-5 lg:touch-auto">
        <button type="button" data-handle onClick={(e) => { if (e.detail === 0) step(); /* keyboard; touch and mouse are handled above */ }}
          aria-label={`Places list, ${snap === "full" ? "expanded" : snap === "half" ? "half open" : "collapsed"}. Activate to resize.`}
          className="mx-auto mb-2 flex h-4 w-16 items-center justify-center lg:hidden">
          <span className="h-1 w-10 rounded-pill bg-border-strong" aria-hidden="true" />
        </button>
        {header}
      </div>
      {/* Native scrolling at half and full (pan-y so iOS scrolls the list, not the page or the
          map); at peek the list doesn't scroll and every swipe moves the sheet. */}
      <div ref={list}
        className={`min-h-0 flex-1 px-5 pb-[calc(16px+env(safe-area-inset-bottom))] [-webkit-overflow-scrolling:touch] ${scrolls ? "touch-pan-y overflow-y-auto overscroll-contain" : "touch-none overflow-hidden"} lg:touch-auto lg:overflow-y-auto lg:pb-4`}>
        {children}
      </div>
    </aside>
  );
}
