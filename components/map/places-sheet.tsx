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

  return null; // drag handle and markup follow
}
