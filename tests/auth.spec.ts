import { test, expect } from "@playwright/test";
import { safeNext } from "../src/lib/auth/safe-next";
import { loadSupabaseEnv } from "./helpers/env";
import { fakeSignIn } from "./helpers/fake-session";
import { avatarUrl, displayName } from "../src/lib/auth/display";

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

test("displayName and avatarUrl cope with Google accounts that share little", () => {
  expect(displayName({ email: "a@x.com", user_metadata: { full_name: "Ada Lovelace" } })).toBe(
    "Ada Lovelace",
  );
  expect(displayName({ email: "a@x.com", user_metadata: { name: "Ada" } })).toBe("Ada");
  expect(displayName({ email: "ada.l@x.com", user_metadata: {} })).toBe("ada.l");
  expect(displayName({ email: null, user_metadata: {} })).toBe("เพื่อน");
  expect(displayName({})).toBe("เพื่อน");
  expect(displayName({ user_metadata: { full_name: "   " } })).toBe("เพื่อน");
  expect(avatarUrl({ user_metadata: { avatar_url: "https://x.test/a.png" } })).toBe(
    "https://x.test/a.png",
  );
  expect(avatarUrl({ user_metadata: { avatar_url: "javascript:alert(1)" } })).toBeNull();
  expect(avatarUrl({ user_metadata: {} })).toBeNull();
  expect(avatarUrl({})).toBeNull();
});

test("signed out: a sign-in link that brings the visitor back to this page, on phones and desktop", async ({
  page,
}) => {
  await page.goto("/contents");
  const signIn = page.getByRole("link", { name: "เข้าสู่ระบบ" });
  await expect(signIn).toBeVisible();
  await expect(signIn).toHaveAttribute("href", "/auth/google?next=%2Fcontents");
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/houses");
  // On phones it is a fifth item of the bottom nav, not a button beside the logo.
  const bottomNav = page.getByRole("navigation", { name: "Mobile Bottom Navigation" });
  await expect(bottomNav.getByRole("link", { name: "เข้าสู่ระบบ" })).toBeVisible();
  await expect(bottomNav.getByRole("link", { name: "เข้าสู่ระบบ" })).toHaveAttribute(
    "href",
    "/auth/google?next=%2Fhouses",
  );
  await expect(page.getByRole("link", { name: "เข้าสู่ระบบ" })).toHaveCount(1);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("the bottom nav keeps five big enough items on the narrowest phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Mobile Bottom Navigation" });
  const items = nav.locator("li");
  await expect(items).toHaveCount(5);
  await expect(items.getByRole("link", { name: "เข้าสู่ระบบ" })).toBeVisible();
  // The bar is fixed, so an item that is too wide never scrolls the page: compare edges instead.
  const bar = (await nav.boundingBox())!;
  for (const item of await items.evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      const target = el.firstElementChild!.getBoundingClientRect();
      const label = el.querySelector("span:last-child")!.getBoundingClientRect();
      return {
        left: r.left,
        right: r.right,
        h: target.height,
        labelL: label.left,
        labelR: label.right,
      };
    }),
  )) {
    expect(item.h).toBeGreaterThanOrEqual(44);
    expect(item.left).toBeGreaterThanOrEqual(bar.x);
    expect(item.right).toBeLessThanOrEqual(bar.x + bar.width);
    expect(item.labelL).toBeGreaterThanOrEqual(item.left - 0.5);
    expect(item.labelR).toBeLessThanOrEqual(item.right + 0.5);
  }
});

test("the sign-in link is a big enough target and has no sign-out button before sign-in", async ({
  page,
}) => {
  await page.goto("/");
  const box = await page.getByRole("link", { name: "เข้าสู่ระบบ" }).boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
  await expect(page.getByRole("button", { name: "ออกจากระบบ" })).toHaveCount(0);
  await expect(page.getByRole("menuitem", { name: "ออกจากระบบ" })).toHaveCount(0);
});

test.describe("signed in", () => {
  test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

  const ada = {
    id: "00000000-0000-4000-8000-000000000001",
    email: "ada@example.test",
    user_metadata: { full_name: "Ada Lovelace" },
  };

  test("desktop: the profile button opens a menu with the name and sign out", async ({ page }) => {
    await fakeSignIn(page, url!, ada);
    await page.goto("/contents");
    const profile = page.getByRole("button", { name: "บัญชีของ Ada Lovelace" });
    await expect(profile).toBeVisible();
    await expect(page.getByRole("link", { name: "เข้าสู่ระบบ" })).toHaveCount(0);
    // Sign out is not on the bar itself, only inside the menu.
    await expect(page.getByRole("menuitem", { name: "ออกจากระบบ" })).toHaveCount(0);
    await profile.click();
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    await expect(menu.getByText("Ada Lovelace")).toBeVisible();
    await expect(menu.getByText("ada@example.test")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(profile).toBeFocused();
    await profile.click();
    await page.getByRole("menuitem", { name: "ออกจากระบบ" }).click();
    await expect(page.getByRole("link", { name: "เข้าสู่ระบบ" })).toBeVisible();
  });

  test("phones: the profile sits in the bottom nav and opens the same menu", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await fakeSignIn(page, url!, ada);
    await page.goto("/houses");
    const bottomNav = page.getByRole("navigation", { name: "Mobile Bottom Navigation" });
    const profile = bottomNav.getByRole("button", { name: "บัญชีของ Ada Lovelace" });
    await expect(profile).toBeVisible();
    await profile.click();
    const signOut = page.getByRole("menuitem", { name: "ออกจากระบบ" });
    await expect(signOut).toBeVisible();
    const box = await signOut.boundingBox();
    expect(box!.y + box!.height).toBeLessThanOrEqual(800);
    expect(box!.height).toBeGreaterThanOrEqual(44);
    await signOut.click();
    await expect(bottomNav.getByRole("link", { name: "เข้าสู่ระบบ" })).toBeVisible();
  });
});
