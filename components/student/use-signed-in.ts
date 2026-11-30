"use client";

import { useEffect, useState } from "react";
import { getMyProfile } from "@/lib/supabase";

// true / false once known; null while checking. Uses the profile read (null when signed out).
export function useSignedIn(): boolean | null {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    let cancelled = false;
    getMyProfile().then((p) => !cancelled && setSignedIn(!!p)).catch(() => !cancelled && setSignedIn(false));
    return () => { cancelled = true; };
  }, []);
  return signedIn;
}
