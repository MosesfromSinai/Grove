import { expect, test } from "vitest";
import { homePath } from "./home-path";

test("signed-out visitors browse the feed, students land on the map, businesses on the dashboard", () => {
  expect(homePath(false, null)).toBe("/feed");
  expect(homePath(true, "student")).toBe("/map");
  expect(homePath(true, null)).toBe("/map");
  expect(homePath(true, "business")).toBe("/dashboard");
});
