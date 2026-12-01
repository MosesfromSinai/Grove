// @vitest-environment node
import { expect, test, vi } from "vitest";
import { NextRequest } from "next/server";

// A guest: no Supabase session.
vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({ auth: { getUser: async () => ({ data: { user: null } }) } }),
}));

const { proxy } = await import("./proxy");
const visit = (path: string) => proxy(new NextRequest(new URL(path, "https://grove.test")));

test("a guest on an unknown path is let through to the Grove 404 page", async () => {
  const res = await visit("/does-not-exist");
  expect(res.headers.get("location")).toBeNull();
  expect(res.headers.get("x-middleware-next")).toBe("1");
});

test.each(["/profile", "/club-nights", "/scan", "/pin", "/dashboard", "/dashboard/stats"])("a guest on %s is sent to sign-in", async (path) => {
  const res = await visit(path);
  expect(res.status).toBe(307);
  expect(new URL(res.headers.get("location")!).pathname).toBe("/sign-in");
  expect(res.cookies.get("grove_next")?.value).toBe(path); // returns there after sign-in
});
