"use client";

import { createClient } from "@/lib/supabase/client";
import { useSearchParams } from "next/navigation";

const ERROR_MESSAGES: Record<string, string> = {
  missing_code: "Sign-in failed. Please try again.",
  oauth_error: "Sign-in failed. Please try again.",
  no_user: "Sign-in failed. Please try again.",
};

export default function SignInForm() {
  const searchParams = useSearchParams();
  const errorKey = searchParams.get("error");
  const errorMessage = errorKey
    ? (ERROR_MESSAGES[errorKey] ?? "Something went wrong.")
    : null;

  async function handleSignIn() {
    const supabase = createClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${siteUrl}/auth/callback`,
        queryParams: {
          // Show school accounts first; doesn't hard-restrict to .edu
          // (business owners may sign in with non-.edu accounts).
          hd: "*",
        },
      },
    });
  }

  // Layout follows docs/design/mockups/Main.dc.html: green hero with floating food tiles and the
  // deal pill, the cream wordmark and slogan, then the cream sign-in sheet.
  const tile = "grove-float absolute flex items-center justify-center rounded-[22px] shadow-[0_10px_24px_rgba(0,0,0,0.18)]";
  return (
    <>
      <div className="relative min-h-[420px] flex-1">
        <span className="absolute -top-[70px] -left-[90px] size-[300px] rounded-full bg-green" aria-hidden="true" />
        <span className="absolute top-[250px] -right-[60px] size-[200px] rounded-full bg-green" aria-hidden="true" />
        <span className={`${tile} top-[92px] left-[34px] size-[72px] -rotate-[8deg] rounded-[24px] bg-peach`} style={{ animationDuration: "4s" }} aria-hidden="true"><TacoArt /></span>
        <span className={`${tile} top-[70px] right-[40px] size-16 rotate-[10deg] bg-green-tint`} style={{ animationDuration: "5s" }} aria-hidden="true"><DrinkArt /></span>
        <span className={`${tile} top-[196px] right-[70px] size-[68px] -rotate-[6deg] bg-peach-deep`} aria-hidden="true"><PizzaArt /></span>
        <span className="absolute top-[214px] left-[44px] flex -rotate-[4deg] items-center gap-1.5 rounded-pill bg-orange px-3.5 py-2 text-sm font-extrabold text-ink shadow-[0_10px_24px_rgba(0,0,0,0.18)]" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="7.5" r="1.5" /></svg>
          Free drink with any meal
        </span>
        <div className="absolute inset-x-7 top-[300px] flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-14 items-center justify-center rounded-full bg-bg-student" aria-hidden="true">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="text-green"><path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14" /><path d="M5 19 13 11" /></svg>
            </span>
            <span className="font-heading text-[64px] leading-none font-extrabold tracking-[-2.5px] text-bg-student">grove</span>
          </div>
          <p className="font-heading text-[26px] leading-[1.15] font-bold tracking-[-0.5px] text-orange-light">Where food finds its campus.</p>
        </div>
      </div>
      <section aria-label="Sign in" className="flex flex-col gap-4 rounded-t-[32px] bg-bg-student px-6 pt-8 pb-10">
        <h1 className="text-[26px] leading-[1.15] tracking-[-0.5px]">Deals from the spots around campus, made for students.</h1>
        {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
        <button
          onClick={handleSignIn}
          className="mt-2 flex h-[60px] w-full items-center justify-center gap-3 rounded-[18px] bg-ink px-3 text-[15px] font-extrabold whitespace-nowrap text-white hover:bg-ink/90"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 9 12 4l10 5-10 5z" /><path d="M6 11v5c3 2.5 9 2.5 12 0v-5" /><path d="M22 9v6" /></svg>
          Sign in with your school Google account
        </button>
        <p className="flex items-center justify-center gap-1.5 text-sm font-semibold text-ink-muted">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-green" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m3 7 9 6 9-6" /></svg>
          Use your @ucr.edu email.
        </p>
        <p className="mt-2 text-center text-xs leading-normal text-ink-fine">Restaurant owners: sign in with the Google account Grove invited.</p>
      </section>
    </>
  );
}

function TacoArt() {
  return (
    <svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true"><path d="M6 44a26 26 0 0 1 52 0z" fill="#F6C453" stroke="#1A2019" strokeWidth="2.5" strokeLinejoin="round" /><path d="M10 40c3-6 7-4 10-8 3 3 7 1 10-3 3 3 7 3 10 0 3 2 7 3 10 9" fill="none" stroke="#2E9B57" strokeWidth="4" strokeLinecap="round" /><circle cx="22" cy="36" r="3" fill="#E8553B" /><circle cx="40" cy="34" r="3" fill="#E8553B" /></svg>
  );
}

function DrinkArt() {
  return (
    <svg width="42" height="42" viewBox="0 0 64 64" aria-hidden="true"><path d="M18 20h28l-4 36a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4z" fill="#E9CFA8" stroke="#1A2019" strokeWidth="2.5" strokeLinejoin="round" /><path d="M16 20h32" stroke="#1A2019" strokeWidth="2.5" strokeLinecap="round" /><path d="M36 20 42 4" stroke="#1E7A46" strokeWidth="4" strokeLinecap="round" /><circle cx="27" cy="50" r="3" fill="#3A2A1E" /><circle cx="34" cy="52" r="3" fill="#3A2A1E" /><circle cx="31" cy="44" r="3" fill="#3A2A1E" /><circle cx="38" cy="46" r="3" fill="#3A2A1E" /></svg>
  );
}

function PizzaArt() {
  return (
    <svg width="46" height="46" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 16 56 16 32 58z" fill="#F6C453" stroke="#1A2019" strokeWidth="2.5" strokeLinejoin="round" /><path d="M8 16h48" stroke="#C9782B" strokeWidth="6" strokeLinecap="round" /><circle cx="26" cy="26" r="4" fill="#E8553B" /><circle cx="38" cy="29" r="4" fill="#E8553B" /><circle cx="31" cy="41" r="3.5" fill="#E8553B" /></svg>
  );
}
