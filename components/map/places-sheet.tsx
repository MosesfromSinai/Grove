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

  return null; // mouse drag and markup follow
}
