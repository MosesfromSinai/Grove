"use client";

import { createClient } from "@/lib/supabase/client";
import { useSearchParams } from "next/navigation";
import { BackButton } from "@/components/student/back-button";
import { OwnerTextLink } from "@/components/brand/owner-text-link";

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

  // Students: hd "*" makes Google list only school and work accounts. Business owners: no
  // domain hint, and the account chooser is forced so a personal account (e.g. gmail.com) can
  // be picked. Either way the callback sends invited business accounts to /dashboard.
  async function handleSignIn(business = false) {
    const supabase = createClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${siteUrl}/auth/callback`,
        queryParams: business ? { prompt: "select_account" } : { hd: "*" },
      },
    });
  }

  // Layout follows docs/design/mockups/Main.dc.html as normal flowing layout: tiles, then the
  // wordmark and slogan, then the sheet, so nothing overlaps at any height. On desktop the hero
  // fills the left half and the sign-in panel is centered on the right.
  const tile = "grove-float absolute flex items-center justify-center rounded-[22px] shadow-[0_10px_24px_rgba(0,0,0,0.18)]";
  return (
    <>
      <div className="relative flex flex-1 flex-col overflow-hidden px-7 pt-[max(16px,env(safe-area-inset-top))] pb-10 lg:min-h-dvh lg:justify-center lg:px-16">
        <span className="absolute -top-[70px] -left-[90px] size-[300px] rounded-full bg-green lg:size-[460px]" aria-hidden="true" />
        <span className="absolute top-[250px] -right-[60px] size-[200px] rounded-full bg-green lg:top-auto lg:-bottom-20 lg:size-[340px]" aria-hidden="true" />
        <BackButton className="relative z-10 mb-2 lg:absolute lg:top-6 lg:left-6" />
        <div className="relative h-[200px] shrink-0 lg:absolute lg:inset-0 lg:h-auto" aria-hidden="true">
          <span className={`${tile} top-[30px] left-[6px] size-[72px] -rotate-[8deg] rounded-[24px] bg-peach lg:top-[14%] lg:left-[14%] lg:scale-125`} style={{ animationDuration: "4s" }}><TacoArt /></span>
          <span className={`${tile} top-[8px] right-[12px] size-16 rotate-[10deg] bg-green-tint lg:top-[12%] lg:right-[16%] lg:scale-125`} style={{ animationDuration: "5s" }}><DrinkArt /></span>
          <span className={`${tile} top-[124px] right-[42px] size-[68px] -rotate-[6deg] bg-peach-deep lg:top-auto lg:right-[20%] lg:bottom-[14%] lg:scale-125`}><PizzaArt /></span>
          <span className="absolute top-[142px] left-[16px] flex -rotate-[4deg] items-center gap-1.5 rounded-pill bg-orange px-3.5 py-2 text-sm font-extrabold whitespace-nowrap text-ink shadow-[0_10px_24px_rgba(0,0,0,0.18)] lg:top-auto lg:bottom-[22%] lg:left-[12%]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="7.5" r="1.5" /></svg>
            Free drink with any meal
          </span>
        </div>
        <div className="relative mt-6 flex flex-col gap-3 lg:mt-0 lg:items-center lg:text-center">
          <div className="flex items-center gap-3">
            <span className="flex size-[clamp(44px,14vw,56px)] shrink-0 items-center justify-center rounded-full bg-bg-student lg:size-20" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="size-[54%] text-green"><path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14" /><path d="M5 19 13 11" /></svg>
            </span>
            <span className="font-heading text-[clamp(48px,16vw,64px)] leading-none font-extrabold tracking-[-2.5px] text-bg-student lg:text-[96px] lg:tracking-[-3.5px]">grove</span>
          </div>
          <p className="max-w-[18ch] font-heading text-[clamp(22px,7vw,26px)] leading-[1.15] font-bold tracking-[-0.5px] text-orange-light lg:max-w-none lg:text-[34px]">Where Small Kitchens Find Big Crowds.</p>
        </div>
      </div>
      <section aria-label="Sign in" className="rounded-t-[32px] bg-bg-student px-6 pt-8 pb-[calc(40px+env(safe-area-inset-bottom))] lg:flex lg:min-h-dvh lg:flex-col lg:justify-center lg:rounded-none lg:px-12">
        <div className="mx-auto flex w-full max-w-[440px] flex-col gap-4">
        <h1 className="text-[26px] leading-[1.15] tracking-[-0.5px] lg:text-[34px]">Deals from the spots around campus, made for students.</h1>
        {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
        <button
          onClick={() => handleSignIn()}
          className="mt-2 flex min-h-[60px] w-full items-center justify-center gap-2.5 rounded-[18px] bg-ink px-3 text-[clamp(13px,3.9vw,15px)] leading-tight font-extrabold text-white hover:bg-ink/90"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 9 12 4l10 5-10 5z" /><path d="M6 11v5c3 2.5 9 2.5 12 0v-5" /><path d="M22 9v6" /></svg>
          Sign in with your school Google account
        </button>
        <p className="flex items-center justify-center gap-1.5 text-sm font-semibold text-ink-muted">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-green" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m3 7 9 6 9-6" /></svg>
          Use your @ucr.edu email.
        </p>
        <button type="button" onClick={() => handleSignIn(true)}
          className="flex min-h-12 w-full items-center justify-center rounded-[18px] border-2 border-border-strong bg-surface px-2 text-[clamp(12.5px,3.6vw,15px)] leading-tight font-extrabold text-green-dark hover:bg-green-tint/60 focus-visible:outline-2 focus-visible:outline-green">
          Already have a business account? Log in here
        </button>
        <OwnerTextLink className="-mt-2" />
        </div>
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
