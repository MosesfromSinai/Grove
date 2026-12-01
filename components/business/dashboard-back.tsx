"use client";

// The dashboard's back button: history inside Grove, otherwise the overview. On the overview
// itself (the business home) it shows only when there's somewhere to go back to.
import { usePathname } from "next/navigation";
import { BackButton } from "@/components/student/back-button";

export function DashboardBack() {
  const home = usePathname() === "/dashboard";
  return <BackButton fallback="/dashboard" onlyWithHistory={home} className="mb-4" />;
}
