// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import SignInForm from "./sign-in-form";
const oauth = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/client", () => ({ createClient: () => ({ auth: { signInWithOAuth: oauth } }) }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams() }));
vi.mock("@/components/student/back-button", () => ({ BackButton: () => null }));
let root: Root;
let container: HTMLDivElement;
beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  oauth.mockReset().mockResolvedValue({});
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => root.render(<SignInForm />));
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); });

const click = (label: string) => act(async () =>
  [...container.querySelectorAll("button")].find((b) => b.textContent?.includes(label))!.click());

test("school sign-in keeps the school-account hint", async () => {
  await click("Sign in with your school Google account");
  expect(oauth.mock.calls[0][0].options.queryParams).toEqual({ hd: "*" });
});

test("business log-in forces the account chooser with no domain hint", async () => {
  await click("Already have a business account? Log in here");
  const { options } = oauth.mock.calls[0][0];
  expect(options.queryParams).toEqual({ prompt: "select_account" });
  expect(options.redirectTo).toMatch(/\/auth\/callback$/);
});

test("the old fine print is gone and the Text us line stays", () => {
  expect(container.textContent).not.toContain("Restaurant owners: sign in");
  expect(container.textContent).toContain("Own a restaurant near campus?");
});
