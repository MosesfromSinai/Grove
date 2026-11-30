import { Suspense } from "react";
import { PhoneOnly } from "@/components/student/phone-only";
import { PinForm } from "@/components/student/pin-form";

export default function PinPage() {
  return (
    <Suspense fallback={null}>
      <PhoneOnly>
        <PinForm />
      </PhoneOnly>
    </Suspense>
  );
}
