import { expect, test } from "vitest";
import { isPrivatePath } from "./private-paths";

test.each([
  "/scan",
  "/pin",
  "/club-nights",
  "/profile",
  "/dashboard",
  "/dashboard/settings",
  "/dashboard/deals/new",
])("keeps %s behind sign-in", (path) => {
  expect(isPrivatePath(path)).toBe(true);
});

test.each([
  "/",
  "/feed",
  "/map",
  "/deals/8f2c1e4a-0000-4000-8000-000000000000",
  "/b/orange-peel-tacos",
  "/sign-in",
  "/auth/callback",
  "/does-not-exist",
  "/profiles",
  "/dashboards",
])("opens %s to signed-out visitors", (path) => {
  expect(isPrivatePath(path)).toBe(false);
});
