import { Suspense } from "react";
import { PhoneOnly } from "@/components/student/phone-only";
import { Scanner } from "@/components/student/scanner";

export default function ScanPage() {
  return (
    <Suspense fallback={null}>
      <PhoneOnly>
        <Scanner />
      </PhoneOnly>
    </Suspense>
  );
}