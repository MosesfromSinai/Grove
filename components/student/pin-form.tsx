"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getDeal } from "@/lib/supabase";
import type { DealDetail, Redemption } from "@/lib/supabase";
import { PinEntry } from "./pin-entry";
import { RedeemedView } from "./redeemed-view";

export function PinForm() {
  const dealId = useSearchParams().get("deal");
  const [deal, setDeal] = useState<DealDetail | null | undefined>(undefined); // undefined = loading
  const [redemption, setRedemption] = useState<Redemption | null>(null);

  useEffect(() => {
    if (!dealId) return;
    let cancelled = false;
    getDeal({ id: dealId })
      .then((d) => {
        if (!cancelled) setDeal(d);
      })
      .catch(() => {
        if (!cancelled) setDeal(null);
      });
    return () => {
      cancelled = true;
    };
  }, [dealId]);

  if (redemption) return <RedeemedView redemption={redemption} />;

  if (!dealId || deal === null) {
    return (
      <div className="pt-10 text-center">
        <h1 className="text-2xl">Deal not found</h1>
        <Link href="/feed" className="mt-6 inline-flex min-h-11 items-center rounded-button bg-ink px-6 font-semibold text-white">
          Browse deals
        </Link>
      </div>
    );
  }

  if (deal === undefined) return <p role="status" className="pt-10 text-center text-ink-muted">Loading…</p>;

  // Same sheet content as the scanner's PIN sheet (docs/design/mockups/Scan.dc.html).
  return (
    <div className="flex flex-col gap-4 pt-2">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl tracking-[-0.4px]">Enter the store PIN</h1>
        <p className="text-sm leading-normal text-ink-muted">Ask the cashier at {deal.business.name} for their 4-digit Grove PIN.</p>
        <p className="mt-1 font-extrabold">{deal.title}</p>
      </div>
      <PinEntry deal={deal} onRedeemed={setRedemption} />
      <Link href={`/deals/${deal.id}`} className="flex h-11 items-center justify-center text-[15px] font-bold text-green-dark">Back to deal</Link>
    </div>
  );
}
