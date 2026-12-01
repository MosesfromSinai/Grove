"use client";

// Phone and tablet dashboard header (below lg): logo, the page name, and a menu button that
// opens a sheet with every dashboard link and Sign out. The desktop sidebar stays as it was.
import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { BusinessIdentity } from "@/components/business/business-context";
import { DashboardNav, dashboardLinks } from "@/components/business/dashboard-nav";
import { signOut } from "@/lib/supabase";

export function DashboardTopBar() {
  const pathname = usePathname();
  const sheet = useRef<HTMLDialogElement>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutFailed, setSignOutFailed] = useState(false);
  const page = dashboardLinks.find((l) => l.href === pathname)?.label ?? "Dashboard";
  const close = () => sheet.current?.close();

  async function leave() {
    setSigningOut(true);
    setSignOutFailed(false);
    try {
      await signOut();
      // A full reload on purpose, like Profile: no cached dashboard state survives.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/sign-in");
    } catch {
      setSignOutFailed(true);
      setSigningOut(false);
    }
  }

  return <>
    <header className="sticky top-0 z-40 grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-border-strong bg-surface-dashboard px-4 pt-[env(safe-area-inset-top)] lg:hidden">
      <Link href="/dashboard" aria-label="Grove business dashboard" className="inline-flex min-h-14 items-center justify-self-start rounded-button focus-visible:outline-2 focus-visible:outline-green">
        <Logo compact />
      </Link>
      <p className="max-w-[45vw] truncate font-heading text-base font-extrabold text-ink">{page}</p>
      <button type="button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}
        className="flex size-11 items-center justify-center justify-self-end rounded-button text-ink hover:bg-green-tint/60 focus-visible:outline-2 focus-visible:outline-green">
        <Menu aria-hidden="true" className="size-6" strokeWidth={2} />
      </button>
    </header>

    <dialog ref={sheet} aria-label="Dashboard menu" onClick={(e) => e.target === sheet.current && close()}
      className="m-0 mt-auto max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-card bg-surface-dashboard p-4 pb-[calc(16px+env(safe-area-inset-bottom))] text-ink shadow-card backdrop:bg-ink/40 lg:hidden">
      <div className="flex items-center justify-between">
        <p className="font-heading text-lg font-extrabold">Menu</p>
        <button type="button" aria-label="Close menu" onClick={close}
          className="flex size-11 items-center justify-center rounded-button hover:bg-green-tint/60 focus-visible:outline-2 focus-visible:outline-green">
          <X aria-hidden="true" className="size-6" strokeWidth={2} />
        </button>
      </div>
      <BusinessIdentity />
      <DashboardNav onNavigate={close} />
      <div className="mt-3 border-t border-border pt-3">
        <button type="button" onClick={leave} disabled={signingOut}
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold text-destructive hover:bg-green-tint/60 disabled:opacity-60">
          <LogOut aria-hidden="true" className="size-5 shrink-0" strokeWidth={2} />
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
        {signOutFailed && <p role="alert" className="mt-1 text-sm font-semibold text-brown">Couldn&apos;t sign out. Try again.</p>}
      </div>
    </dialog>
  </>;
}
