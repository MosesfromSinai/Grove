# Status — Where Grove Is Right Now

The project's live memory. Read this first every session. Overwrite it (don't append) whenever the current state changes, so it always describes **now**. History goes in `LOG.md`, not here.

_Last updated: 2026-12-11 by Moses_

---

## Current phase

**After Week 4 (Nov 22).** The Week 4 pilot window (Nov 9–15) has passed. Positioning is final: Grove is a campus marketing agency, one $179/month plan (club nights included) plus $0.50 per verified visit (`CLAUDE.md` → What Grove is, Business model and pitch numbers).
**Production:** https://grove-jade.vercel.app on real data (`NEXT_PUBLIC_DATA_SOURCE=supabase` since Nov 4; every PR also gets a preview link).
**Staff-scan mode and push are stretch goals** (#19, #20, #39, #40, #60, #61, #78, #91–#93, #95, #121, #122).

| Gate | State |
|---|---|
| Week 1: students log in with a school Google account | Done (Oct 27) |
| Week 2: first test redemption, one sticker and two phones; link-only deal stays out of feed and map | Done (Nov 4; link-only covered by SQL tests) |
| Week 3: a club claims a club night and a member redeems from its link | Claim, link and owner results are on production (Nov 10); a member redeeming from a club link hasn't been run end to end yet |
| Week 4: first real redemption at a business near UCR | Open: no pilot redemption is recorded in this repo |

## Done since Nov 9
Student app (feed, map, deal page, scanner, PIN backup, sticker page, club night claim, profile), business dashboard (overview, post deal with repeat days and visibility, My deals with Share links and QR, club night posting, results and cancel, stats, sticker, redemption settings, truck pin), claim cap and location range check, the #41 security pass (below), Stats new vs. returning students (#166), the design canvas match (#168), Next.js 16.4.6 (#169), and signed-out visitors at `/` landing on `/feed` (#170).

## Remaining work
- **Pilot:** onboard a real restaurant (#79), test the dashboard at the counter (#80), first real redemption, owner-reported fixes (#81), outreach (#82).
- **#80 (Adolfo, Nov 22):** the hosted checkpoint on his dedicated test business passed (posting, sharing, at-home sticker redemption, counts, Stats, End now, Cancel, repeating link-only). Still pending: Realtime event delivery, PIN, printing, and owner phone/tablet at a real counter. Clean up test data by that business's ID, not with the broad `[test]%` snippet below, so other testers' rows stay.
- **Phone checks:** security phone checks on production (#158), PWA install on Android (#159).
- **Demo and pitch:** demo script (#25), pitch deck (#26), competitor slide (#44).
- **Interviews:** restaurant and student interviews for everyone (#27, #46, #68, #83, #99; #104, #107, #111, #116, #118), student survey (#67), pricing questions (#98).
- **Optional:** Sentry (#22).
- **Week 3 gate:** a club member redeems from a club night link end to end on production.

## Open PRs
- **#163 (Hikaru, push notifications): blocked.** Stretch goal; adds a migration, the `notify-deal` function, VAPID secrets and a cron job, and needs Supabase and Vercel setup plus a team decision. Left open and untouched.

## Blockers

- **Interview results:** none recorded in this repo; they live in the shared Drive folder. The pitch numbers in `CLAUDE.md` are estimates until interviews confirm them.
- **Settings (done):** Vercel Authentication is off for previews. `NEXT_PUBLIC_SITE_URL` is set for Production only, so previews sign in on their own domain. Supabase Auth on grove-dev is Google-only; its Redirect URLs are `https://grove-jade.vercel.app/**`, `http://localhost:3000/**`, and `https://grove-*-mosesfromsinais-projects.vercel.app/**`.
- **Everyone:** CI ("Lint, typecheck, build") runs `npm test` too. Run `npm run lint && npm run typecheck && npm test && npm run build` (Node 22) before pushing. SQL tests: `npx supabase@2.122.0 db reset && npx supabase@2.122.0 test db` with Docker running.

## Changes in teammates' areas (2026-11-22 and 2026-11-24, Moses, temporary override)
- Hikaru's `docs/team/hikaru.md` #98: pricing questions updated to the $179/month plan plus $0.50 per visit.
- Adolfo's `docs/team/adolfo.md` #74 and #82: sticker copy is "Scan in Grove to redeem"; pilot offer is "first campaign free".
- Adolfo's `components/business/render-sticker.ts`: sticker text "Scan in the Grove app" → "Scan in Grove to redeem" (no download framing).
- Celso's PR #164 (`celso/public-browse`): merged main into it (STATUS conflict, kept main's) and merged it.
- Edward's PR #161 (`edward/student-states`): merged main into it and merged it. Closed #66 per his LOG.
- Edward's PR #160 (`TheEdwardVan-patch-2`, `docs/LOG.md`): removed his duplicated LOG lines, cleaned the wording of his Nov 12 line, and merged it.
- Hikaru's PR #162 (`hikaru/week4-map-polish`): merged main into it; `components/pwa/install-guide.tsx` button reads "Add to home screen" with a plus icon instead of "Install Grove" with a download icon (no-download positioning), and `tests/map-browser/map.browser.mjs` follows it; `docs/team/hikaru.md` #98 notes the final pricing for the interview guide. Merged.
- Edward's `docs/team/edward.md`: ticked finished tasks (#53, #54, #57, #58, #59, #62, #63, #64, #65, #66, #108, #109, #110) and added his open #157.
- Adolfo's `docs/team/adolfo.md`: ticked finished tasks (#73, #74, #75, #76, #77, #112, #113, #114, #115).
- Design match (`moses/design-match`, 2026-11-23): Celso's `app/(auth)/layout.tsx` and `app/(auth)/sign-in/sign-in-form.tsx` (canvas hero and sheet; tagline unchanged); Edward's `components/student/deal-card.tsx`, `feed.tsx`, `format.ts`, `scanner.tsx`, `redeemed-view.tsx`, `club-nights.tsx`, `club-night-claimed.tsx` and `app/(student)/feed/page.tsx`; Adolfo's `components/business/business-overview.tsx`, `my-deals.tsx`, `business-stats.tsx`, `business-context.tsx` and `app/(business)/dashboard/deals/page.tsx`; Hikaru's `components/map/pin-details.tsx`.
- Celso's `lib/auth/public-paths.ts` and `lib/auth/public-paths.test.ts` (`moses/root-to-feed`, 2026-11-24): `/` is now public so `app/page.tsx` can send signed-out visitors to `/feed` (team decision of 2026-11-24).
- Adolfo's `components/business/business-overview.tsx` (health fixes, 2026-11-24): the empty visits text says "Sticker and PIN redemptions count" (staff scan is stretch).
- Adolfo's `components/business/dashboard-placeholder.tsx` (health fixes, 2026-11-24): deleted; no page imported it.
- Stale branches deleted (2026-11-24): Adolfo's `adolfo/business-stats`, `adolfo/club-night-results` and `adolfo/deal-sharing` (superseded by #152, #153 and #154); Edward's `edward/scanner-PIN-backup-and-sticker-page` (PR #139 merged; its extra LOG lines are already on main); and the merged `adolfo/counter-sticker`, `adolfo/dashboard-data`, `adolfo/dashboard-review`, `adolfo/open-club-nights`, `adolfo/overview`, `adolfo/redemption-settings`, `hikaru/food-trucks-and-pwa` and `TheEdwardVan-patch-1`. Kept: `adolfo/deal-share-recovery`, `adolfo/staff-management`, `adolfo/staff-scanner` (work not on main) and `hikaru/push-notifications` (#163).
- Adolfo's `adolfo/deal-share-recovery` merged (2026-11-24, `moses/adolfo-share-fix`): `components/business/deal-share.tsx` and its test take his QR recovery fix (#81); `components/business/render-sticker.ts` line 1 reads "Scan in Grove"; `docs/team/adolfo.md` keeps main's content plus his #80/#81 acceptance table and a condensed Nov 22 entry; his LOG section's 27 step-by-step Nov 19–22 lines are condensed to three. Branch deleted after merge.
- Adolfo's `components/business/business-stats.tsx` (2026-11-24, `moses/stats-touch-target`): range buttons `min-h-10` → `min-h-11` (44px touch target).
- Student app matched to the canvas (2026-11-29, `moses/match-mockups`, Moses overrode file ownership): signed-in students land on `/map` (`app/page.tsx`, Celso's `app/(auth)/auth/callback/route.ts`); Hikaru's `components/map/*` and `lib/geo/nearby.ts` (full-screen map, floating controls, bottom sheet / desktop panel, miles, `[test]` businesses hidden); Edward's `app/(student)/layout.tsx`, `deals/[id]`, `scan`, `pin`, `components/student/feed.tsx`, `deal-card.tsx`, `format.ts`, `bottom-nav.tsx`, `profile.tsx`, `phone-only.tsx` (desktop top bar and 720px column, phone-only redeem, Around campus empty state); Hikaru's `components/pwa/install-guide.tsx` (Profile-only card); Celso's `app/(auth)/sign-in/sign-in-form.tsx` and Adolfo's `components/business/dashboard-shell.tsx` (shared `components/brand/logo.tsx`).
- Remaining screens matched to the canvas (2026-11-30, `moses/mockups-rest`, Moses overrode ownership): mockup sources added in `docs/design/mockups/`. Celso's `app/(auth)/sign-in/sign-in-form.tsx`; Edward's `app/(student)/deals/[id]/page.tsx`, `app/b/[slug]/page.tsx`, `app/globals.css` (canvas animations), `components/student/scanner.tsx`, `redeemed-view.tsx`, `pin-form.tsx`, `format.ts`, `bottom-nav.tsx`, `app/(student)/layout.tsx` and new `pin-entry.tsx` and `used-today.tsx`; Hikaru's `components/map/map-explorer.tsx`, `nearby-map.tsx`, `truck-location.tsx`, `public/icons/*` (new leaf, from `scripts/make-icons.mjs`); Adolfo's `components/business/business-overview.tsx`, `my-deals.tsx`, `business-stats.tsx`, `post-deal-form.tsx`, `counter-sticker.tsx`, `redemption-settings.tsx`, `club-night-posting.tsx`, `business-onboarding.tsx`, `dashboard-nav.tsx` and the `app/(business)/dashboard` page headers.
- Phone and desktop fixes (2026-11-30, `moses/phone-desktop-fixes`, Moses overrode ownership): `/` routed in `proxy.ts` (`lib/auth/home-path.ts`, `app/page.tsx`). Celso's `app/(auth)/layout.tsx` and `sign-in-form.tsx` (flowing phone layout, desktop split, new slogan "Where Small Kitchens Find Big Crowds."). Edward's `app/(student)/layout.tsx`, `deals/[id]`, `club-nights`, `app/b/layout.tsx`, `app/b/[slug]/page.tsx`, `components/student/student-shell.tsx`, `back-button.tsx`, `use-signed-in.ts`, `feed.tsx` (guest Sign in), `scanner.tsx`, `pin-form.tsx`, `used-today.tsx`, `redeemed-view.tsx` (back and close use history, else /map). Hikaru's `components/map/map-explorer.tsx`, `places-sheet.tsx`, `filter-panel.tsx`, `nearby-map.tsx`/`.css` (smaller pins), `pin-details.tsx`, `spot-list.tsx` (tag pills), `lib/geo/nearby.ts` (filters, tags) and `deals_nearby` (returns tags, migration `20261130000000_business_tags.sql`). Adolfo's `components/business/business-onboarding.tsx` (Food options tag checkboxes). Near campus pill removed.
- Businesses have a `tags` column (halal, vegetarian, vegan), set by owners in Business setup; only `supabase/seed.sql` tags the demo businesses.
- Map first for everyone (2026-11-30, `moses/map-touch-fixes`, Moses overrode ownership): `/` sends every visitor to `/map` (business accounts to the dashboard), replacing the Nov 24 `/feed` rule; guests get "Sign in to redeem" that returns to the deal (`/sign-in?next=`). Files: `proxy.ts`, `lib/auth/home-path.ts`, Celso's auth routing; Edward's `app/(student)/deals/[id]/page.tsx`, `components/student/feed.tsx`, `scanner.tsx` (flowing layout, PIN sheet above content), `phone-only.tsx` (back button); Hikaru's `components/map/places-sheet.tsx` (drag from anywhere with momentum, native list scrolling), `quick-chips.tsx` (16px ends, fade, pan-x), `map-explorer.tsx` and `filter-panel.tsx` (desktop toolbar above the map).
- Compact map controls, independent list scrolling, back buttons on every page (2026-11-30, `moses/map-sheet-scroll`, Moses overrode ownership; affects Hikaru, Edward, Adolfo): Hikaru's `components/map/quick-chips.tsx` (36px borderless chips; all four fit at 390pt), `map-explorer.tsx`, `places-sheet.tsx` (list scrolls on its own at half and full; only the handle and header move the sheet), `filter-panel.tsx`; Edward's `components/student/back-button.tsx`, `feed.tsx`, `profile.tsx`, `scanner.tsx`, `redeemed-view.tsx`, `components/brand/logo.tsx`; Celso's `app/(auth)/sign-in/sign-in-form.tsx`; Adolfo's `components/business/dashboard-shell.tsx` and new `dashboard-back.tsx`; `app/layout.tsx` (history tracking).
- Map card layout (2026-11-30, `moses/map-card-layout`, Moses overrode ownership; affects Hikaru, Edward): phone map is a rounded card under sticky header and chips tiers, the list scrolls with the page, a tapped pin shows a compact spot card inside the map, and there's no back button on the map. Hikaru's `components/map/map-explorer.tsx`, `nearby-map.tsx`/`.css` (compact attribution bottom left, refit on resize and filter changes), new `spot-card.tsx`, `quick-chips.tsx` (1px outline), `spot-list.tsx` (picked-row highlight); `places-sheet.tsx` and its test removed. Edward's `components/brand/logo.tsx` (22px compact wordmark).
- Map stays still and bug sweep (2026-11-30, `moses/map-stays-put`, Moses overrode ownership; affects Hikaru, Edward, Adolfo): Hikaru's `components/map/nearby-map.tsx` (resize only resizes, no refit; wheel zoom only while a desktop pointer is over the map; a picked pin eases into view) and `map-explorer.tsx` (card height in svh); Edward's `components/student/club-night-claimed.tsx` (safe QR file name), `app/(student)/not-found.tsx` and the deal and sticker not-found states (back buttons); Adolfo's `components/business/business-onboarding.tsx` (sample address select styled for WebKit); new `app/not-found.tsx`.
- Guest 404 and phone dashboard nav (2026-11-30, `moses/guest-404-dash-nav`, Moses overrode ownership; affects Celso, Adolfo): Celso's `proxy.ts` and `lib/auth/public-paths.ts` → `lib/auth/private-paths.ts` with its test (explicit private list; unknown paths reach the 404 page for guests), new `proxy.test.ts`; Adolfo's `components/business/dashboard-shell.tsx` (sidebar desktop only), `dashboard-nav.tsx` (shared link list, vertical layout, closes the sheet on tap) and new `dashboard-top-bar.tsx` (phone top bar and menu sheet with Sign out).
- Demo day (2026-12-11, `moses/demo-day`; affects Celso): Celso's `app/(auth)/sign-in/sign-in-form.tsx` shows the shared `components/brand/owner-text-link.tsx` ("Own a restaurant near campus? Text us →") below the sign-in button.
- Profile business sign in (2026-12-11, `moses/profile-owner-login`; affects Edward, Celso): Edward's `components/student/profile.tsx` and its test (owner card above Sign out); Celso's `app/(auth)/sign-in/sign-in-form.tsx` (`?account=choose` shows Google's account chooser).
- Business login (2026-12-11, `moses/business-login`, Moses approved; affects Celso, Edward): Celso's `app/(auth)/sign-in/sign-in-form.tsx` (business log-in button replaces the owners' fine print; no `hd`, `prompt=select_account`) and new `sign-in-form.test.tsx`; Edward's `components/student/profile.tsx` and its test (business card from #183 removed).

## Pilot owner setup (Moses, by hand)

No self-signup for businesses. In the grove-dev SQL editor, **before the owner's first sign-in**:

1. Create the business with your own profile as a temporary owner (`owner_id` is required):
   ```sql
   insert into businesses (owner_id, name, campus_id, location, address, hours, is_truck)
   select '<your profile id>', 'Taco Place', c.id,
     st_setsrid(st_makepoint(<lng>, <lat>), 4326)::geography, '<address>',
     '{"mon": [["11:00", "21:00"]]}', false
   from campuses c where c.email_domain = 'ucr.edu'
   returning id;
   ```
2. Invite the owner: `insert into business_members (business_id, email, role) values ('<business id>', '<owner email, lower case>', 'owner');`
3. The owner signs in with Google. `handle_new_user()` sets their role to `business` and links `user_id`.
4. Hand over ownership: `update businesses set owner_id = (select id from profiles where email = '<owner email>') where id = '<business id>';`
5. The owner opens `/dashboard` and sets the PIN; print the sticker for `/b/<qr_slug>`.

If the owner already signed in before step 2, also run `update profiles set role = 'business' where email = '<owner email>';` and set `business_members.user_id` to their profile id.

## Test data on grove-dev

The seed deals have expired. To test the feed, map, sticker page (`/b/orange-peel-tacos`), and club night claims on real data, run in the grove-dev SQL editor:

```sql
-- Live public deal at a seed business for the next 4 hours
insert into deals (business_id, title, description, discount_type, discount_value, students_only, starts_at, ends_at)
select id, '[test] $2 off any taco', 'Test deal', 'amount_off', 2, true, now(), now() + interval '4 hours'
from businesses where qr_slug = 'orange-peel-tacos' returning id;

-- Open club night tomorrow, 6–9 PM
insert into club_nights (business_id, night_date, start_time, end_time, giveback)
select id, (now() at time zone 'America/Los_Angeles')::date + 1, '18:00', '21:00', '[test] 15% back to your club'
from businesses where qr_slug = 'orange-peel-tacos' returning id;

-- Clean up when done (redemptions first; also removes a claimed night's link-only deal)
delete from redemptions where deal_id in (select id from deals where title like '[test]%'
  union select deal_id from club_nights where giveback like '[test]%');
with n as (delete from club_nights where giveback like '[test]%' returning deal_id)
delete from deals where title like '[test]%' or id in (select deal_id from n);
```

Redeeming by sticker needs you within 150 m of the business (seed coordinates are near UCR). The PIN backup needs a PIN set for that business first. Re-running `supabase/seed.sql` also refreshes the seed deals, but fails once real redemptions exist on them.

## Security test results
**2026-11-09, Moses (#41).** Fresh local `db reset`, then `npm run test:db` (7 pgTAP files, 137 checks; 22 served-function tests) and `npm test` (118 passed). Staff-scan cases are skipped (stretch). Celso's Security test log isn't edited; these rows are the #41 results.

| Check | How | Result |
|---|---|---|
| Browser can't insert into `redemptions` | `rls_security.test.sql`; only security-definer functions insert | Pass |
| `staff_pin`, `claimed_by` (and `owner_id`, `student_location`) never reach the browser | `rls_security.test.sql` column-grant checks | Pass |
| Link-only deals stay out of `deals_nearby` and the sticker page | `nearby_and_truck_location.test.sql` (even for the owner); `deals_read_public` RLS; `getBusinessBySlug` filters public | Pass |
| Service role key not in client bundles | Built `.next/static` (39 files): no `service_role`, no `SUPABASE_SERVICE_ROLE_KEY`, no key value; only JWT is the anon key | Pass |
| Once per day | `redeem.test.sql`, `redeem.db.test.ts` (`ALREADY_REDEEMED_TODAY`) | Pass |
| PIN lockout (5 bad PINs, per student per business) | `rls_security.test.sql` | Pass |
| Redeem rate limit (10 attempts a minute) | `rls_security.test.sql` (counts attempts, not successes) | Pass |
| Club night claim cap (3 per 7 days) | `claim_club_night.test.sql` | Pass |
| Out-of-range location is `INVALID_LOCATION` | `redeem.test.sql`, `redeem.db.test.ts` | Pass |
| `grove_next` can't open-redirect | `lib/auth/next-path.test.ts` (`//`, `/\`, schemes, control characters, `/auth/*` rejected); callback redirects only to a same-site path | Pass |
| One business can't read or change another's deals, redemptions, club nights or pin | New `cross_business.test.sql` (12 checks, Orange Peel's owner against Pepper Tree) | Pass |
| No keys in the repo or its git history (#43, Celso, 2026-11-22) | gitleaks on all 336 commits (every branch, merge diffs included); working-tree hits are only git-ignored local files | Pass |
| Signed-out visitors read only public data (#156, Celso, 2026-11-22) | `anon_browse.test.sql` (22 checks): no redemptions, profiles, members, club nights or attempts; no link-only deals in discovery; no writes; no redeem or claim functions | Pass |

**Phone checks on production (manual):**
1. Screenshot a Redeemed screen and show it later: the live clock and animation give it away.
2. Scan a photo of the Orange Peel sticker from far away: `TOO_FAR`.
3. Deny location and tap Redeem: the location message and the PIN link show.
4. Scan a `/deals/<id>` QR with the phone camera: it opens the deal only, no green screen.
5. Sign out, press Back: no profile or redemption data shows.
6. Sign in with a non-UCR Google account and try to redeem: `NOT_VERIFIED_STUDENT`.

## Open decisions

| Decision | Owner | Needed by |
|---|---|---|
| Demo date | Team | Next sync |
| Final name ("Grove" may be trademarked) | Team | Before slides are final |
| Which clubs and fraternities to pursue; none confirmed (paid student ambassadors at new campuses from Year 2 are decided) | Team | Before club night outreach |

## Business status

- **Pricing (decided 2026-11-22):** one $179/month plan for 9 school months, club nights included, plus $0.50 per verified visit; first campaign free for pilot restaurants. Interviews still test it (#98).
- Interviews (five hypotheses, see `CLAUDE.md` → Business): individual results aren't recorded in this repo; notes live in the shared Drive folder.
- Lean Canvas: Hikaru closed #97 on Nov 12 after reviewing the completed Activity 2 canvas.
- Pilot businesses signed: none recorded in this repo. Offer: first campaign free.
- **Financial model (2026-11-24):** Financial Modeling of Grove in the Team-01-Grove Drive folder. Founders unpaid until Year 3; 3 paid student ambassadors per new campus from Year 2; 25 Staples flyers per restaurant per monthly campaign; Year 1 costs about $2.8K. Numbers are projections.
- Pitch deck says "8 of 10 restaurants we interviewed": confirm against the interview notes in Drive before presenting.
- Effort table: Celso's attendance cell (#47) is still open.
