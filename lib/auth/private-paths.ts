// Pages proxy.ts sends signed-out visitors to sign-in from: anything that redeems, claims, or
// shows student or business data. The proxy remembers the page in grove_next. Everything else
// (feed, map, deal and sticker pages, and unknown addresses, which get the Grove 404 page)
// opens for guests. The anon role only reads public data: RLS hides link-only deals from
// discovery, and redemptions and profiles have no anon grant. Add new private pages here.
const PRIVATE_ROOTS = ["/profile", "/club-nights", "/scan", "/pin", "/dashboard"];

export function isPrivatePath(pathname: string): boolean {
  return PRIVATE_ROOTS.some((root) => pathname === root || pathname.startsWith(`${root}/`));
}
