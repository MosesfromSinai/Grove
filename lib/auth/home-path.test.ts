import { expect, test } from "vitest";
import { homePath } from "./home-path";

test("everyone lands on the map except business accounts, which open the dashboard", () => {
  expect(homePath(false, null)).toBe("/map");
  expect(homePath(true, "student")).toBe("/map");
  expect(homePath(true, null)).toBe("/map");
  expect(homePath(true, "business")).toBe("/dashboard");
});
