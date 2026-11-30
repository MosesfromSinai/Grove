import { expect, test } from "vitest";
import { settleSnap } from "./places-sheet";

const sizes = { peek: 186, half: 422, full: 771 };

test("a slow release settles on the nearest snap", () => {
  expect(settleSnap(sizes, 300, 0, "peek")).toBe("peek");
  expect(settleSnap(sizes, 330, 0, "peek")).toBe("half");
  expect(settleSnap(sizes, 650, 0, "half")).toBe("full");
});

test("a flick carries the sheet at least one snap in its direction", () => {
  expect(settleSnap(sizes, 200, 1, "peek")).toBe("half");
  expect(settleSnap(sizes, 410, -1, "half")).toBe("peek");
  expect(settleSnap(sizes, 760, 3, "full")).toBe("full");
});
