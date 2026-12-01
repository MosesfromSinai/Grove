"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, CalendarDays, LayoutDashboard, Plus, QrCode, Store, Tags } from "lucide-react";
import { cn } from "@/lib/utils";

export const dashboardLinks = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/deals/new", label: "Post a deal", icon: Plus },
  { href: "/dashboard/deals", label: "My deals", icon: Tags },
  { href: "/dashboard/club-nights", label: "Club nights", icon: CalendarDays },
  { href: "/dashboard/stats", label: "Stats", icon: BarChart3 },
  { href: "/dashboard/settings", label: "QR sticker & PIN", icon: QrCode },
  { href: "/dashboard/onboarding", label: "Business setup", icon: Store },
];

export function DashboardNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Business dashboard" className="flex flex-col gap-1.5">
      {dashboardLinks.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={onNavigate}
          aria-current={pathname === href ? "page" : undefined}
          className={cn(
            "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold text-ink-nav transition-colors hover:bg-green-tint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green lg:px-4",
            pathname === href && "bg-green-tint font-extrabold text-green-dark",
          )}
        >
          <Icon aria-hidden="true" className="size-5 shrink-0" strokeWidth={2} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function DashboardTip() {
  const posting = usePathname() === "/dashboard/deals/new";
  return <div className="mt-5 hidden flex-col gap-1.5 rounded-[18px] bg-green-dark p-4 text-bg-student lg:mt-auto lg:flex">
    <p className="font-heading text-base font-extrabold">{posting ? "Tip" : "Your sticker never changes"}</p>
    <p className="text-[13px] leading-[1.45] text-green-tint">{posting
      ? "Keep titles short and specific: “$2 off any burrito” tells students what to expect."
      : "Print it once. Whatever deal is live is what students can redeem."}</p>
  </div>;
}
