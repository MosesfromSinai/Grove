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
  businesses: MapBusiness[];
  selectedId: string | null;
  onSelect: (id: string) => void;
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

export function NearbyMap({ center, businesses, selectedId, onSelect }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapboxMap | null>(null);
  const markerButtons = useRef(new Map<string, HTMLButtonElement>());
  const selected = useRef(selectedId);
  const select = useRef(onSelect);
  const markers = useRef(new Map<string, { marker: Marker; business: MapBusiness }>());
  const originMarker = useRef<Marker | null>(null);

  useEffect(() => { select.current = onSelect; }, [onSelect]);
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
          // Panning stays within about 5 km of campus.
          maxBounds: [[UCR_CENTER.lng - 0.055, UCR_CENTER.lat - 0.045], [UCR_CENTER.lng + 0.055, UCR_CENTER.lat + 0.045]],
        });
        map.current = instance;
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

  useEffect(() => {
    if (!ready || !map.current || failed) return;
    map.current.resize();
    // Keep the center in the open part of the map: below the floating controls and, on a
    // phone, above the bottom sheet (46dvh + the 57px tab bar). Desktop has a side panel.
    const desktop = window.matchMedia("(min-width: 1024px)").matches;
    map.current.easeTo({
      padding: { top: 160, bottom: desktop ? 0 : Math.round(window.innerHeight * 0.46) + 57, left: 0, right: 0 },
      center: [center.lng, center.lat],
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : 500,
    });
  }, [center, ready, failed]);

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
