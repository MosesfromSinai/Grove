"use client";

// Phone and tablet dashboard header (below lg): logo, the page name, and a menu button that
// opens a sheet with every dashboard link and Sign out. The desktop sidebar stays as it was.
import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { dashboardLinks } from "@/components/business/dashboard-nav";

export function DashboardTopBar() {
  const pathname = usePathname();
  const sheet = useRef<HTMLDialogElement>(null);
  const page = dashboardLinks.find((l) => l.href === pathname)?.label ?? "Dashboard";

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
  </>;
}
