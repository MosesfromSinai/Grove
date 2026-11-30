import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { NEXT_COOKIE, safeNextPath } from "@/lib/auth/next-path";
import { isPublicPath } from "@/lib/auth/public-paths";
import { homePath } from "@/lib/auth/home-path";

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh session — must happen before any redirect logic.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // "/" is routed here, per request, instead of in app/page.tsx: that page's redirect was
  // cached by the CDN with the signed-out answer (/feed), so everyone landed on Deals.
  if (pathname === "/") {
    const { data: profile } = user
      ? await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle()
      : { data: null };
    const home = NextResponse.redirect(new URL(homePath(!!user, profile?.role), request.url));
    for (const cookie of supabaseResponse.cookies.getAll()) home.cookies.set(cookie);
    home.headers.set("Cache-Control", "private, no-store");
    return home;
  }

  // A guest's "Sign in" button links to /sign-in?next=<page> so sign-in returns them there.
  if (pathname === "/sign-in" && !user) {
    const next = safeNextPath(request.nextUrl.searchParams.get("next"));
    if (next) {
      supabaseResponse.cookies.set(NEXT_COOKIE, next, {
        httpOnly: true,
        sameSite: "lax",
        secure: request.nextUrl.protocol === "https:",
        path: "/",
        maxAge: 600,
      });
    }
  }

  // Signed-out visitors can browse the feed, map and deal pages (#156); see lib/auth/public-paths.ts.
  if (!user && !isPublicPath(pathname)) {
    const redirect = NextResponse.redirect(new URL("/sign-in", request.url));
    // Remember the page (e.g. a shared deal link) so the callback can return to it (#109).
    const next = safeNextPath(pathname + request.nextUrl.search);
    if (next) {
      redirect.cookies.set(NEXT_COOKIE, next, {
        httpOnly: true,
        sameSite: "lax",
        secure: request.nextUrl.protocol === "https:",
        path: "/",
        maxAge: 600,
      });
    }
    return redirect;
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
