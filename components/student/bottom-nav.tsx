"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const tabs = [
  {
    href: "/map",
    label: "Map",
    icon: (
      <Icon>
        <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
        <line x1="9" x2="9" y1="3" y2="18" />
        <line x1="15" x2="15" y1="6" y2="21" />
      </Icon>
    ),
  },
  {
    href: "/feed",
    label: "Deals",
    icon: (
      <Icon>
        <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
        <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
      </Icon>
    ),
  },
  {
    href: "/profile",
    label: "Profile",
    icon: (
      <Icon>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
      </Icon>
    ),
  },
];

// Phone: a bottom tab bar (57px tall; the map sheet sits just above it).
// Desktop (1024px+): a 72px cream top bar with the logo and the links as one segmented pill.
export function BottomNav() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname.startsWith(href);
  return (
    <>
      <nav aria-label="Main" className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="flex px-2 py-1.5">
          {tabs.map((tab) => (
            <li key={tab.href} className="flex-1">
              <Link href={tab.href} aria-current={isActive(tab.href) ? "page" : undefined}
                className={`mx-auto flex min-h-11 w-full flex-col items-center justify-center gap-0.5 rounded-pill px-3 text-xs font-semibold ${isActive(tab.href) ? "bg-green-tint text-green-dark" : "text-ink-nav"}`}>
                {tab.icon}
                {tab.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <header className="fixed inset-x-0 top-0 z-30 hidden h-[72px] border-b border-border-soft bg-bg-student lg:block">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-6">
          <Link href="/map" aria-label="Grove home" className="rounded-button focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green"><Logo /></Link>
          <nav aria-label="Main">
            <ul className="flex gap-1 rounded-pill border border-border bg-surface p-1 shadow-card">
              {tabs.map((tab) => (
                <li key={tab.href}>
                  <Link href={tab.href} aria-current={isActive(tab.href) ? "page" : undefined}
                    className={`flex min-h-11 items-center gap-2 rounded-pill px-4 text-sm font-bold [&_svg]:size-5 ${isActive(tab.href) ? "bg-green-tint text-green-dark" : "text-ink-muted hover:text-ink"}`}>
                    {tab.icon}
                    {tab.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
    </>
  );
}
