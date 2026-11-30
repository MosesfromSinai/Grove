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
import { useGoBack } from "./back-button";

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
  const goBack = useGoBack(dealId ? `/deals/${dealId}` : "/map");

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
      // stop() throws synchronously when the camera never started (permission denied, no camera).
      try {
        scanner?.stop().then(() => scanner?.clear()).catch(() => {});
      } catch {
        try { scanner?.clear(); } catch { /* nothing was rendered */ }
      }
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

      {/* One flowing column, so short screens never stack text on the PIN link; it scrolls
          if a long message needs more room. */}
      <div className="relative flex h-full flex-col items-center overflow-y-auto px-4 pt-[max(16px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))]">
      <div className="relative z-10 flex w-full items-center justify-between gap-2.5">
        <button type="button" onClick={goBack} aria-label="Close scanner" className={glass}>
          <svg width="20" height="20" viewBox="0 0 24 24" {...stroke} strokeWidth="2.4"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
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

      {position && (
        <p className="relative z-10 mt-[clamp(16px,6dvh,56px)] flex max-w-full items-center gap-1.5 rounded-pill bg-green/90 px-3.5 py-2 text-[13px] font-bold whitespace-nowrap">
          <svg width="14" height="14" viewBox="0 0 24 24" {...stroke} strokeWidth="2.4"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
          <span className="truncate">Location on{deal ? ` · at ${deal.business.name}` : ""}</span>
        </p>
      )}

      <div className="relative z-0 mt-5 size-[min(260px,36dvh)] shrink-0 overflow-hidden rounded-[28px] shadow-[0_0_0_100vmax_rgba(8,10,8,0.55)]" aria-hidden="true">
        <span className="absolute top-0 left-0 size-11 rounded-tl-[28px] border-t-[5px] border-l-[5px] border-orange" />
        <span className="absolute top-0 right-0 size-11 rounded-tr-[28px] border-t-[5px] border-r-[5px] border-orange" />
        <span className="absolute bottom-0 left-0 size-11 rounded-bl-[28px] border-b-[5px] border-l-[5px] border-orange" />
        <span className="absolute right-0 bottom-0 size-11 rounded-br-[28px] border-r-[5px] border-b-[5px] border-orange" />
        {phase === "scanning" && <span className="grove-scan absolute inset-x-4 top-3 h-[3px] rounded-sm bg-orange-light shadow-[0_0_14px_3px_rgba(255,138,31,0.6)]" />}
      </div>

      <div className="relative z-10 mt-6 flex flex-col items-center gap-2 px-2 text-center">
        <p className="font-heading text-2xl leading-[1.15] font-extrabold tracking-[-0.4px]">Scan the Grove code at the counter.</p>
        <p className="text-sm text-border-strong">Hold steady. It scans on its own.</p>
        {notSticker && <p role="status" className="text-sm font-semibold text-orange-light">That isn&apos;t a Grove sticker.</p>}
        {message && <p role={canRetry ? "alert" : "status"} className="mt-1 text-sm font-semibold">{message}</p>}
        {canRetry && (
          <button type="button" onClick={retry} className="mt-1 flex min-h-11 items-center rounded-button bg-surface px-6 font-semibold text-ink">Try again</button>
        )}
      </div>

      <button type="button" onClick={() => setPinOpen(true)} disabled={!deal}
        className="relative z-10 mt-auto h-11 shrink-0 px-4 pt-4 text-sm font-bold text-orange-light underline disabled:opacity-60">
        No location? Ask staff for the store PIN.
      </button>
      </div>

      {pinOpen && deal && (
        <>
          <div className="absolute inset-0 z-20 bg-[rgba(8,10,8,0.5)]" aria-hidden="true" onClick={() => setPinOpen(false)} />
          <section role="dialog" aria-modal="true" aria-labelledby="pin-title" className="absolute inset-x-0 bottom-0 z-30 mx-auto flex max-w-md flex-col gap-4 rounded-t-[28px] bg-bg-student px-6 pt-3 pb-[max(32px,env(safe-area-inset-bottom))] text-ink">
            <div className="h-1 w-10 self-center rounded-sm bg-border-strong" aria-hidden="true" />
            <div className="flex flex-col gap-1.5">
              <h2 id="pin-title" className="text-2xl tracking-[-0.4px]">Enter the store PIN</h2>
              <p className="text-sm leading-normal text-ink-muted">Ask the cashier at {deal.business.name} for their 4-digit Grove PIN.</p>
            </div>
            <PinEntry deal={deal} onRedeemed={setRedemption} />
            <button type="button" onClick={() => setPinOpen(false)} className="h-11 text-[15px] font-bold text-green-dark">Back to scanner</button>
          </section>
        </>
      )}
    </div>
  );
}
