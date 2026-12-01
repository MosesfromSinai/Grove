"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as MapboxMap, Marker } from "mapbox-gl";
import { MapPin } from "lucide-react";
import { UCR_CENTER, type Coordinates, type MapBusiness } from "@/lib/geo/nearby";
import "mapbox-gl/dist/mapbox-gl.css";
import "./nearby-map.css";
import { DEAL_ICON, NO_DEAL_ICON, pinClass, pinElement, pinLabel } from "./pin-icons";

type Props = {
  center: Coordinates;
  fitKey?: number; // bump to refit the map (the locate button)
  businesses: MapBusiness[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onBackgroundClick?: () => void; // a tap on the map itself (not a pin)
};

const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

// Only Grove pins should stand out: hide Mapbox's own place icons and labels (restaurants,
// shops, hotels, parks) but keep schools, so the campus label stays. Streets and the
// attribution are untouched.
function hidePlaceIcons(map: MapboxMap) {
  for (const layer of map.getStyle()?.layers ?? []) {
    if (!layer.id.includes("poi")) continue;
    try {
      const existing = map.getFilter(layer.id);
      const education = ["==", ["get", "class"], "education"];
      map.setFilter(layer.id, (existing ? ["all", existing, education] : education) as Parameters<MapboxMap["setFilter"]>[1]);
    } catch {
      map.setLayoutProperty(layer.id, "visibility", "none");
    }
  }
}

export function NearbyMap({ center, fitKey = 0, businesses, selectedId, onSelect, onBackgroundClick }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapboxMap | null>(null);
  const markerButtons = useRef(new Map<string, HTMLButtonElement>());
  const selected = useRef(selectedId);
  const select = useRef(onSelect);
  const markers = useRef(new Map<string, { marker: Marker; business: MapBusiness }>());
  const originMarker = useRef<Marker | null>(null);

  useEffect(() => { select.current = onSelect; }, [onSelect]);
  const background = useRef(onBackgroundClick);
  useEffect(() => { background.current = onBackgroundClick; }, [onBackgroundClick]);
  const initialCenter = useRef(center);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    selected.current = selectedId;
    for (const [id, button] of markerButtons.current) {
      button.setAttribute("aria-pressed", String(id === selectedId));
    }
  }, [selectedId]);

  useEffect(() => {
    if (!token || !container.current) return;
    let cancelled = false;
    let instance: MapboxMap | null = null;
    const ownedMarkers = markers.current;
    const ownedButtons = markerButtons.current;
    const timeout = window.setTimeout(() => {
      if (!cancelled) setFailed(true);
    }, 15_000);
    void import("mapbox-gl")
      .then(({ default: mapboxgl }) => {
        if (cancelled || !container.current) return;
        instance = new mapboxgl.Map({
          container: container.current,
          accessToken: token,
          style: "mapbox://styles/mapbox/streets-v12",
          center: [initialCenter.current.lng, initialCenter.current.lat],
          zoom: 14,
          minZoom: 12,
          attributionControl: false, // re-added compact at the bottom left, clear of the legend
          // Panning stays within about 5 km of campus.
          maxBounds: [[UCR_CENTER.lng - 0.055, UCR_CENTER.lat - 0.045], [UCR_CENTER.lng + 0.055, UCR_CENTER.lat + 0.045]],
        });
        map.current = instance;
        instance.addControl(new mapboxgl.AttributionControl({ compact: true }), "bottom-left");
        // A tap on the map itself, not a pin (marker clicks bubble up to the map's container).
        instance.on("click", (e) => {
          const target = e.originalEvent?.target;
          if (target instanceof Element && target.closest(".grove-map-pin")) return;
          background.current?.();
        });
        // Page scrolling must never zoom the map: wheel zoom is off on touch devices, and on
        // desktop it's on only while the pointer is over the map.
        instance.scrollZoom.disable();
        if (!window.matchMedia("(pointer: coarse)").matches) {
          const el = instance.getCanvasContainer();
          el.addEventListener("mouseenter", () => instance?.scrollZoom.enable());
          el.addEventListener("mouseleave", () => instance?.scrollZoom.disable());
        }
        // The current camera, for tests and debugging (read-only data attributes on the frame).
        instance.on("moveend", () => {
          const frame = container.current?.parentElement;
          if (!frame || !instance) return;
          const { lat, lng } = instance.getCenter();
          frame.dataset.center = `${lat.toFixed(6)},${lng.toFixed(6)}`;
          frame.dataset.zoom = instance.getZoom().toFixed(5);
        });
        instance.on("load", () => {
          if (cancelled || !instance) return;
          hidePlaceIcons(instance);
          window.clearTimeout(timeout);
          setFailed(false);
          setReady(true);
        });
        instance.on("error", () => {
          if (!cancelled) setFailed(true);
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      for (const { marker } of ownedMarkers.values()) marker.remove();
      ownedMarkers.clear();
      ownedButtons.clear();
      originMarker.current?.remove();
      originMarker.current = null;
      instance?.remove();
      map.current = null;
    };
  }, []);

  // A real resize (rotation, a desktop window) only resizes the canvas and keeps the current
  // center and zoom. It never refits: iOS Safari's toolbar used to change the card height while
  // scrolling, and the refit made the map zoom by itself.
  useEffect(() => {
    const el = container.current?.parentElement;
    if (!el || typeof ResizeObserver === "undefined") return;
    let frame = 0;
    const observer = new ResizeObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => map.current?.resize()); });
    observer.observe(el);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  // A tapped pin or list row brings that spot into view above the spot card, keeping the
  // zoom (within 13.5–16). This is the only camera move besides the fit below and the user's own.
  const panned = useRef<string | null>(null);
  useEffect(() => {
    if (!ready || !map.current || failed || !selectedId || panned.current === selectedId) return;
    const spot = businesses.find((b) => b.id === selectedId);
    if (!spot) return;
    panned.current = selectedId;
    const desktop = window.matchMedia("(min-width: 1024px)").matches;
    map.current.easeTo({
      center: [spot.lng, spot.lat],
      zoom: Math.min(16, Math.max(13.5, map.current.getZoom())),
      padding: desktop ? { top: 0, bottom: 0, left: 0, right: 0 } : { top: 24, bottom: 160, left: 24, right: 24 },
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 400,
    });
  }, [selectedId, businesses, ready, failed]);
  useEffect(() => { if (!selectedId) panned.current = null; }, [selectedId]);
  // Frame campus and the Grove spots (zoom 13.5–16) inside the card. Refits only on first load,
  // Locate (a new origin or fitKey) and filter changes (a new set of spots); never on scroll or resize.
  const fitted = useRef<string | null>(null);
  useEffect(() => {
    if (!ready || !map.current || failed) return;
    const key = `${center.lat},${center.lng},${fitKey},${businesses.map((b) => b.id).join()}`; // first load, Locate (center, fitKey), filter changes (the set of spots)
    if (fitted.current === key) return;
    fitted.current = key;
    map.current.resize();
    const points = [center, ...businesses];
    const lngs = points.map((p) => p.lng);
    const lats = points.map((p) => p.lat);
    const desktop = window.matchMedia("(min-width: 1024px)").matches;
    // The controls live outside the card now; only the legend and locate button sit inside,
    // at the bottom right.
    const padding = desktop ? { top: 56, bottom: 72, left: 56, right: 56 } : { top: 40, bottom: 72, left: 32, right: 32 };
    const bounds: [[number, number], [number, number]] = [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]];
    const camera = map.current.cameraForBounds(bounds, { padding, maxZoom: 16 });
    // Ease to the middle of the spots with the same padding, so the open area stays centered
    // even when the zoom is clamped (a wide spread would otherwise zoom out past 13.5).
    const zoom = camera?.zoom ?? 14;
    map.current.easeTo({
      // Too spread out to fit at zoom 13.5: keep campus (the origin) in the middle instead.
      center: zoom < 13.5 ? [center.lng, center.lat] : [(bounds[0][0] + bounds[1][0]) / 2, (bounds[0][1] + bounds[1][1]) / 2],
      zoom: Math.min(16, Math.max(13.5, zoom)),
      padding,
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500,
    });
  }, [center, businesses, fitKey, ready, failed]);

  useEffect(() => {
    if (!ready || !map.current || failed) return;
    let cancelled = false;
    void import("mapbox-gl").then(({ default: mapboxgl }) => {
      if (cancelled || !map.current) return;
      if (!originMarker.current) {
        const origin = document.createElement("span");
        origin.className = "grove-map-origin";
        origin.setAttribute("aria-label", "Distance origin");
        originMarker.current = new mapboxgl.Marker({ element: origin })
          .setLngLat([center.lng, center.lat]).addTo(map.current);
      }
      originMarker.current.setLngLat([center.lng, center.lat]);

      // Reconcile by business id: location/filter refreshes keep surviving buttons,
      // focus and Mapbox listeners instead of rebuilding every marker.
      const ids = new Set(businesses.map((business) => business.id));
      for (const [id, { marker }] of markers.current) {
        if (!ids.has(id)) {
          marker.remove();
          markers.current.delete(id);
          markerButtons.current.delete(id);
        }
      }
      for (const business of businesses) {
        const existing = markers.current.get(business.id);
        if (existing) {
          const button = markerButtons.current.get(business.id)!;
          const previous = existing.business;
          if (previous.name !== business.name || !!previous.deals.length !== !!business.deals.length) {
            button.classList.toggle("grove-map-deal", business.deals.length > 0);
            button.classList.toggle("grove-map-regular", business.deals.length === 0);
            button.setAttribute("aria-label", pinLabel(business));
            button.querySelector(".grove-map-pinName")!.textContent = business.name;
            button.querySelector(".grove-map-pinCircle")!.innerHTML = business.deals.length ? DEAL_ICON : NO_DEAL_ICON;
          }
          if (previous.lng !== business.lng || previous.lat !== business.lat) {
            existing.marker.setLngLat([business.lng, business.lat]);
          }
          existing.business = business;
          continue;
        }
        const button = pinElement(business);
        button.setAttribute("aria-pressed", String(business.id === selected.current));
        markerButtons.current.set(business.id, button);
        button.addEventListener("click", () => select.current(business.id));
        const marker = new mapboxgl.Marker({ element: button, anchor: "bottom" })
          .setLngLat([business.lng, business.lat])
          .addTo(map.current);
        markers.current.set(business.id, { marker, business });
      }
    });
    return () => { cancelled = true; };
  }, [businesses, center, ready, failed]);

  const preview = !token || failed;
  return (
    <section aria-label="Map of nearby food spots" className="grove-map-frame">
      <div ref={container} className="grove-map-canvas" hidden={preview} />
      {preview ? (
        <div className="grove-map-preview">
          <p className="grove-map-notice">
            Pin preview · Map tiles unavailable
          </p>
          <span className="grove-map-center">
            <MapPin size={20} aria-hidden="true" />
            Search center
          </span>
          {businesses.map((business) => (
            <button
              key={business.id}
              type="button"
              aria-label={pinLabel(business)}
              aria-pressed={business.id === selectedId}
              onClick={() => onSelect(business.id)}
              className={`grove-map-previewPin ${pinClass(business)}`}
              style={{
                left: `${50 + (business.lng - center.lng) * 1_500}%`,
                top: `calc(var(--grove-map-mid) - ${(business.lat - center.lat) * 1_600}%)`,
              }}
            >
              <span className="grove-map-pinName" aria-hidden="true">{business.name}</span>
              {/* Static SVG strings from pin-icons.ts; no user data. */}
              <span className="grove-map-pinCircle" dangerouslySetInnerHTML={{ __html: business.deals.length ? DEAL_ICON : NO_DEAL_ICON }} />
              <span className="grove-map-pinTail" />
            </button>
          ))}
        </div>
      ) : (
        !ready && (
          <p className="grove-map-notice" role="status">
            Loading map…
          </p>
        )
      )}
    </section>
  );
}
