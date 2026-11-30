import assert from "node:assert/strict";
import { test } from "vitest";
import { getDealsNearby, UCR_CENTER } from "../../mocks";
import {
  formatDistance,
  groupNearbyBusinesses,
  activeFilterCount,
  filterSpots,
  isTestBusiness,
  NO_FILTERS,
  monogram,
  NEARBY_RADIUS_M,
  WALKING_RADIUS_M,
} from "./nearby";

test("multiple public deals share one pin and link-only deals stay hidden", async () => {
  const rows = await getDealsNearby({
    ...UCR_CENTER,
    radiusM: NEARBY_RADIUS_M,
  });
  const pins = groupNearbyBusinesses(rows);
  assert.equal(pins.length, 8);
  const tacos = pins.find((pin) => pin.id === "biz-opt")!;
  assert.equal(tacos.deals.length, 2);
  assert.ok(tacos.deals.every((deal) => !deal.title.includes("Club")));
  assert.equal(pins.find((pin) => pin.id === "biz-tia")!.deals.length, 0);
  assert.ok(
    pins.every(
      (pin, index) => index === 0 || pins[index - 1].distanceM <= pin.distanceM,
    ),
  );
});

test("open-now, deals, and walking-radius filters combine", async () => {
  const all = { ...UCR_CENTER, radiusM: NEARBY_RADIUS_M };
  const open = groupNearbyBusinesses(
    await getDealsNearby({ ...all, openNow: true }),
  );
  assert.equal(open.length, 7);
  assert.ok(open.every((pin) => pin.openNow));
  const walking = groupNearbyBusinesses(
    await getDealsNearby({ ...all, radiusM: WALKING_RADIUS_M }),
  );
  assert.equal(walking.length, 4);
  const filtered = groupNearbyBusinesses(
    await getDealsNearby({
      ...all,
      radiusM: WALKING_RADIUS_M,
      openNow: true,
      hasDeals: true,
    }),
  );
  assert.equal(filtered.length, 3);
  assert.ok(
    filtered.every(
      (pin) =>
        pin.openNow &&
        pin.deals.length > 0 &&
        pin.distanceM <= WALKING_RADIUS_M,
    ),
  );
});

test("an origin far from campus returns no pins", async () => {
  assert.deepEqual(
    groupNearbyBusinesses(
      await getDealsNearby({ lat: 0, lng: 0, radiusM: NEARBY_RADIUS_M }),
    ),
    [],
  );
});

test("distance labels are miles with one decimal", () => {
  assert.equal(formatDistance(373), "0.2 mi");
  assert.equal(formatDistance(1_400), "0.9 mi");
  assert.equal(formatDistance(20), "0.1 mi");
});

test("test businesses are hidden and spots get a two-letter monogram", () => {
  const row = (name: string) => ({ business_id: name, business_name: name, logo_url: null, is_truck: false, tags: [], lat: 0, lng: 0, distance_m: 1, open_now: true, has_deal: false as const, deal_id: null, title: null, discount_type: null, discount_value: null, ends_at: null, live_until: null, students_only: null, photo_url: null });
  assert.deepEqual(groupNearbyBusinesses([row("[test] Adolfo’s HotDog Shop"), row("Orange Peel Tacos")]).map((b) => b.name), ["Orange Peel Tacos"]);
  assert.ok(isTestBusiness("[TEST] Kitchen"));
  assert.equal(monogram("Orange Peel Tacos"), "OP");
  assert.equal(monogram("Boba"), "BO");
  assert.equal(monogram("Tía's Kitchen"), "TK");
});

test("truck and dietary filters narrow the spots; the count shows active filters", async () => {
  const spots = groupNearbyBusinesses(await getDealsNearby({ ...UCR_CENTER, radiusM: NEARBY_RADIUS_M }));
  assert.deepEqual(filterSpots(spots, { ...NO_FILTERS, vegan: true }).map((s) => s.name), ["Verde Bowl"]);
  assert.ok(filterSpots(spots, { ...NO_FILTERS, trucks: true }).every((s) => s.isTruck));
  assert.deepEqual(filterSpots(spots, { ...NO_FILTERS, trucks: true, halal: true }).map((s) => s.name), ["Saffron Street Halal"]);
  assert.equal(activeFilterCount({ ...NO_FILTERS, openNow: true, halal: true }), 2);
});
