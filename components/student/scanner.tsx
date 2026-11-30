"use client";

// Scanner (docs/design/mockups/Scan.dc.html): full-screen camera with the orange corner frame
// and moving scan line, the REDEEMING bar with the deal title, the location pill, and the
// store PIN sheet. The flashlight button shows only when the phone's camera supports torch.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getDeal, redeem } from "@/lib/supabase";
import type { DealDetail, ErrorCode, Redemption } from "@/lib/supabase";
import { errorMessages } from "./error-messages";
import { PinEntry } from "./pin-entry";
import { RedeemedView } from "./redeemed-view";
import { UsedToday } from "./used-today";

type Phase = "locating" | "denied" | "scanning" | "redeeming" | "done" | "error" | "failed" | "camera-error";
type Torch = { on: boolean; set: (on: boolean) => Promise<void> } | null;

function parseSlug(text: string): string | null {
  const match = text.match(/\/b\/([^/?#]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

const glass = "flex size-11 shrink-0 items-center justify-center rounded-full bg-white/15";
const stroke = { fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export function Scanner() {
  const dealId = useSearchParams().get("deal");
  const [phase, setPhase] = useState<Phase>("locating");
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState<ErrorCode | null>(null);
  const [redemption, setRedemption] = useState<Redemption | null>(null);
  const [notSticker, setNotSticker] = useState(false);
  const [deal, setDeal] = useState<DealDetail | null>(null);
  const [pinOpen, setPinOpen] = useState(false);
  const [torch, setTorch] = useState<Torch>(null);
  const torchApply = useRef<((on: boolean) => Promise<void>) | null>(null);

  useEffect(() => {
    if (!dealId) return;
    let cancelled = false;
    getDeal({ id: dealId }).then((d) => !cancelled && setDeal(d)).catch(() => {});
    return () => { cancelled = true; };
  }, [dealId]);

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setTimeout(() => setPhase("denied"), 0);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setPhase("scanning");
      },
      () => setPhase("denied"),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  useEffect(() => {
    locate();
  }, [locate]);

  useEffect(() => {
    if (phase !== "scanning" || !dealId || !position) return;
    let cancelled = false;
    let handled = false;
    let scanner: import("html5-qrcode").Html5Qrcode | null = null;

    (async () => {
      const { Html5Qrcode } = await import("html5-qrcode");
      if (cancelled) return;
      scanner = new Html5Qrcode("qr-reader");
      try {
        // No qrbox: the library draws no overlay, and the canvas frame below is drawn by us.
        await scanner.start({ facingMode: "environment" }, { fps: 10 }, async (text) => {
          if (handled) return;
          const slug = parseSlug(text);
          if (!slug) {
            setNotSticker(true);
            return;
          }
          handled = true;
          setNotSticker(false);
          setPhase("redeeming");
          try {
            const result = await redeem({ deal_id: dealId, qr_slug: slug, lat: position.lat, lng: position.lng });
            if (result.ok) {
              setRedemption(result.redemption);
              setPhase("done");
            } else {
              setError(result.error);
              setPhase("error");
            }
          } catch {
            // Network or server failure: no ErrorCode, so never leave "Checking your visit…" up.
            setPhase("failed");
          }
        }, () => {});
        try {
          const feature = scanner.getRunningTrackCameraCapabilities().torchFeature();
          if (!cancelled && feature.isSupported()) {
            torchApply.current = (on) => feature.apply(on);
            setTorch({ on: false, set: (on) => feature.apply(on) });
          }
        } catch {
          // No torch capability on this camera; the flashlight button stays hidden.
        }
      } catch {
        if (!cancelled) setPhase("camera-error");
      }
    })();

    return () => {
      cancelled = true;
      torchApply.current = null;
      setTorch(null);
      scanner?.stop().then(() => scanner?.clear()).catch(() => {});
    };
  }, [phase, dealId, position]);

  if (!dealId) {
    return (
      <div className="pt-10 text-center">
        <h1 className="text-2xl">Scan the sticker</h1>
        <p className="mt-2 text-ink-muted">Open a deal and tap Redeem in store to start.</p>
        <Link href="/feed" className="mt-6 inline-flex min-h-11 items-center rounded-button bg-ink px-6 font-semibold text-white">
          Browse deals
        </Link>
      </div>
    );
  }

  if (redemption) return <RedeemedView redemption={redemption} />;
  if (phase === "error" && error === "ALREADY_REDEEMED_TODAY" && deal) return <UsedToday deal={deal} />;

  function retry() {
    setError(null);
    setNotSticker(false);
    setPhase("locating");
    locate();
  }
