import Link from "next/link";
import { Logo } from "@/components/brand/logo";

// Any unknown address. A finished page with a way back into Grove, never Next's bare 404.
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-bg-student px-6 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-center text-ink">
      <Logo />
      <h1 className="mt-8 text-3xl">We couldn&apos;t find that page</h1>
      <p className="mt-2 max-w-sm text-ink-muted">The link may be old or mistyped. The map and today&apos;s deals are a tap away.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/map" className="flex min-h-11 items-center rounded-button bg-green px-6 font-extrabold text-white">Open the map</Link>
        <Link href="/feed" className="flex min-h-11 items-center rounded-button border border-border-strong bg-surface px-6 font-bold text-ink">See deals</Link>
      </div>
    </div>
  );
}
