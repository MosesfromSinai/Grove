"use client";

// Store PIN entry from docs/design/mockups/Scan.dc.html: four boxes, "Confirm and redeem".
// Used by the scanner's PIN sheet and the /pin page.
import { useRef, useState } from "react";
import { redeemPin, type DealDetail, type ErrorCode, type Redemption } from "@/lib/supabase";
import { errorMessages } from "./error-messages";

export function PinEntry({ deal, onRedeemed }: { deal: DealDetail; onRedeemed: (r: Redemption) => void }) {
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ErrorCode | "FAILED" | null>(null);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const pin = digits.join("");

  function type(index: number, value: string) {
    const typed = value.replace(/\D/g, "");
    if (typed.length > 1) { // pasted or autofilled the whole PIN
      const next = typed.slice(0, 4).padEnd(4, " ").split("").map((d) => d.trim());
      setDigits(next);
      boxes.current[Math.min(typed.length, 4) - 1]?.focus();
      return;
    }
    setDigits((current) => current.map((d, i) => (i === index ? typed : d)));
    if (typed && index < 3) boxes.current[index + 1]?.focus();
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (pin.length !== 4 || busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await redeemPin({ deal_id: deal.id, business_id: deal.business.id, pin });
      if (result.ok) onRedeemed(result.redemption);
      else { setError(result.error); setDigits(["", "", "", ""]); boxes.current[0]?.focus(); }
    } catch {
      setError("FAILED");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <fieldset className="flex justify-center gap-3">
        <legend className="sr-only">Store PIN</legend>
        {digits.map((digit, i) => (
          <input key={i} ref={(el) => { boxes.current[i] = el; }} aria-label={`PIN digit ${i + 1}`} type="password" inputMode="numeric" autoComplete="off"
            maxLength={i === 0 ? 4 : 1} value={digit} onChange={(e) => type(i, e.target.value)}
            onKeyDown={(e) => { if (e.key === "Backspace" && !digit && i > 0) boxes.current[i - 1]?.focus(); }}
            className={`h-[68px] w-[60px] rounded-2xl border-2 bg-surface text-center text-[28px] font-extrabold text-ink outline-none focus:border-green ${digit ? "border-green" : "border-border-strong"}`} />
        ))}
      </fieldset>
      {error && <p role="alert" className="text-center text-sm font-semibold text-brown">{error === "FAILED" ? "Something went wrong. Try again." : errorMessages[error]}</p>}
      <button type="submit" disabled={busy || pin.length !== 4}
        className="flex h-14 items-center justify-center rounded-2xl bg-green font-extrabold text-white disabled:opacity-50">
        {busy ? "Checking…" : "Confirm and redeem"}
      </button>
    </form>
  );
}
