import { test, expect } from "@playwright/test";
import { safeNext } from "../src/lib/auth/safe-next";
import { loadSupabaseEnv } from "./helpers/env";

test("safeNext keeps same-site paths and replaces everything else", () => {
  expect(safeNext("/contents")).toBe("/contents");
  expect(safeNext("/contents?x=1#top")).toBe("/contents?x=1#top");
  for (const bad of [
    "//evil.com",
    "/\\evil.com",
    "https://evil.com",
    "javascript:alert(1)",
    "evil",
    "",
    null,
    undefined,
  ]) {
    expect(safeNext(bad), String(bad)).toBe("/");
  }
  expect(safeNext("//evil.com", "/auth/complete")).toBe("/auth/complete");
});

const { url, key } = loadSupabaseEnv();

/** Where Supabase will send the visitor back to, read from its authorize link. */
function returnAddress(location: string) {
  const redirectTo = new URL(location).searchParams.get("redirect_to");
  expect(redirectTo).toBeTruthy();
  return new URL(redirectTo!);
}

test.describe("with a configured project", () => {
  test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

  test("/auth/google sends the visitor to Google through Supabase and comes back to the same page", async ({
    request,
  }) => {
    const res = await request.get("/auth/google?next=/contents", { maxRedirects: 0 });
    expect([302, 303, 307]).toContain(res.status());
    const location = res.headers()["location"];
    expect(location).toMatch(/^https:\/\/[a-z0-9]+\.supabase\.co\/auth\/v1\/authorize\?/);
    expect(location).toContain("provider=google");
    const back = returnAddress(location);
    expect(back.pathname).toBe("/auth/callback");
    expect(back.searchParams.get("next")).toBe("/contents");
  });

  test("a hostile next is replaced before it reaches the sign-in link", async ({ request }) => {
    for (const evil of ["//evil.com", "https://evil.com", "/\\evil.com"]) {
      const res = await request.get(`/auth/google?next=${encodeURIComponent(evil)}`, {
        maxRedirects: 0,
      });
      const location = res.headers()["location"];
      expect(decodeURIComponent(decodeURIComponent(location))).not.toContain("evil.com");
      const back = returnAddress(location);
      expect(back.pathname).toBe("/auth/callback");
      expect(back.searchParams.get("next"), evil).toBe("/");
    }
  });

  test("/auth/callback without a code ends on the calm error page", async ({ request }) => {
    const res = await request.get("/auth/callback", { maxRedirects: 0 });
    expect([302, 303, 307]).toContain(res.status());
    expect(res.headers()["location"]).toContain("/auth/complete?status=error");
  });
});

test("the sign-in result page speaks Thai and offers a way on", async ({ page }) => {
  await page.goto("/auth/complete?status=error");
  await expect(page.getByRole("heading", { name: "เข้าสู่ระบบไม่สำเร็จ" })).toBeVisible();
  await expect(page.getByRole("link", { name: "ลองอีกครั้ง" })).toHaveAttribute(
    "href",
    "/auth/google",
  );
  await page.goto("/auth/complete?status=success");
  await expect(page.getByRole("heading", { name: "เข้าสู่ระบบแล้ว" })).toBeVisible();
  await expect(page.getByRole("link", { name: "กลับหน้าแรก" })).toHaveAttribute("href", "/");
  await page.goto("/auth/complete");
  await expect(page.getByRole("heading", { name: "เข้าสู่ระบบไม่สำเร็จ" })).toBeVisible();
});
