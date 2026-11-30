import type { Metadata } from "next";
import { CounterSticker } from "@/components/business/counter-sticker";
import { RedemptionSettings } from "@/components/business/redemption-settings";

export const metadata: Metadata = { title: "QR sticker & PIN" };

export default function SettingsPage() {
  return <>
    <header className="mb-6 flex flex-col gap-1"><h1 className="text-[34px] tracking-[-0.8px]">Your Grove QR sticker</h1><p className="text-[15px] text-ink-muted">Print it once and put it by the register. Its permanent link works for every deal you post.</p></header>
    <CounterSticker />
    <RedemptionSettings />
  </>;
}
