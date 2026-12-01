"use client";

// The dashboard's back button: history inside Grove, otherwise the overview. On the overview
// itself (the business home) it shows only when there's somewhere to go back to.
import { usePathname } from "next/navigation";
import { BackButton } from "@/components/student/back-button";

export function DashboardBack() {
  const pathname = usePathname();
  // Keyed by page: the shell stays mounted between dashboard pages, the button shouldn't.
  return <BackButton key={pathname} fallback="/dashboard" onlyWithHistory={pathname === "/dashboard"} className="mb-4" />;
}
