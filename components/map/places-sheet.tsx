"use client";

// "Around campus" bottom sheet with three snap points, like Apple Maps: peek (about 22% of the
// screen), half and full. Drag anywhere on it to move it, following the finger, with momentum.
// The list scrolls natively at half and full; a downward swipe while the list is at its top
// collapses the sheet, and any swipe at peek moves the sheet. The map stays draggable above it.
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
