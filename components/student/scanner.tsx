"use client";

// Scanner (docs/design/mockups/Scan.dc.html): full-screen camera with the orange corner frame
// and moving scan line, the REDEEMING bar with the deal title, the location pill, and the
// store PIN sheet. The flashlight button shows only when the phone's camera supports torch.
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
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

  const message =
    phase === "locating" ? "Checking your location…"
    : phase === "redeeming" ? "Checking your visit…"
    : phase === "denied" ? errorMessages.LOCATION_REQUIRED
    : phase === "camera-error" ? "We couldn't open your camera. Allow camera access in your browser settings and try again."
    : phase === "failed" ? "Something went wrong checking your visit. Check your connection and try again."
    : phase === "error" && error ? errorMessages[error]
    : null;
  const canRetry = phase === "denied" || phase === "camera-error" || phase === "failed" || phase === "error";

  return (
    <div className="fixed inset-0 z-40 overflow-hidden bg-ink text-white">
      {/* Camera feed fills the screen; the library renders the video into this element. */}
      <div id="qr-reader" className="absolute inset-0 [&_video]:!h-full [&_video]:!w-full [&_video]:object-cover" />

      <div className="absolute top-[30dvh] left-1/2 size-[260px] -translate-x-1/2 overflow-hidden rounded-[28px] shadow-[0_0_0_100vmax_rgba(8,10,8,0.55)]" aria-hidden="true">
        <span className="absolute top-0 left-0 size-11 rounded-tl-[28px] border-t-[5px] border-l-[5px] border-orange" />
        <span className="absolute top-0 right-0 size-11 rounded-tr-[28px] border-t-[5px] border-r-[5px] border-orange" />
        <span className="absolute bottom-0 left-0 size-11 rounded-bl-[28px] border-b-[5px] border-l-[5px] border-orange" />
        <span className="absolute right-0 bottom-0 size-11 rounded-br-[28px] border-r-[5px] border-b-[5px] border-orange" />
        {phase === "scanning" && <span className="grove-scan absolute inset-x-4 top-3 h-[3px] rounded-sm bg-orange-light shadow-[0_0_14px_3px_rgba(255,138,31,0.6)]" />}
      </div>

      <div className="absolute inset-x-4 top-[max(16px,env(safe-area-inset-top))] flex items-center justify-between gap-2.5">
        <Link href={`/deals/${dealId}`} aria-label="Close scanner" className={glass}>
          <svg width="20" height="20" viewBox="0 0 24 24" {...stroke} strokeWidth="2.4"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </Link>
        <span className="flex min-w-0 flex-col items-center gap-0.5 rounded-[18px] bg-white/15 px-4 py-2 text-center">
          <span className="text-[11px] font-bold tracking-[0.8px] text-border-strong">REDEEMING</span>
          {deal && <span className="max-w-56 truncate text-[15px] font-extrabold">{deal.title}</span>}
        </span>
        {torch ? (
          <button type="button" aria-label={torch.on ? "Turn off flashlight" : "Turn on flashlight"} aria-pressed={torch.on}
            onClick={() => { const on = !torch.on; void torch.set(on).then(() => setTorch({ ...torch, on })).catch(() => {}); }}
            className={`${glass} ${torch.on ? "!bg-orange-light text-ink" : ""}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" {...stroke} strokeWidth="2.2"><path d="M18 6c0 2-2 2-2 4v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4V2h12z" /><path d="M6 6h12M12 12v.01" /></svg>
          </button>
        ) : <span className="size-11 shrink-0" aria-hidden="true" />}
      </div>

    </div>
  );
}
