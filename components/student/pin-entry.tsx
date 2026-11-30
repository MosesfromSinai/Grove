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

  return null; // form markup follows
}
