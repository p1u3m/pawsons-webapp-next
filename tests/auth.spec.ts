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

test("signed out: the account tab goes to the sign-in page on a computer and opens a sign-in sheet on a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/contents");
  const desk = page.getByRole("navigation", { name: "Main Navigation" });
  // A computer goes to the sign-in page.
  await desk.getByRole("link", { name: "ล็อกอิน" }).click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole("link", { name: "เข้าสู่ระบบด้วย Google" })).toHaveAttribute(
    "href",
    "/auth/google?next=%2Faccount",
  );

  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/houses");
  const bottomNav = page.getByRole("navigation", { name: "Mobile Bottom Navigation" });
  const tab = bottomNav.getByRole("link", { name: "ล็อกอิน" });
  await expect(tab).toHaveAttribute("href", "/account");
  await tab.click();
  await expect(page).toHaveURL(/\/houses$/);
  await expect(
    bottomNav
      .getByRole("dialog", { name: "ยินดีต้อนรับ" })
      .getByRole("link", { name: "เข้าสู่ระบบด้วย Google" }),
  ).toHaveAttribute("href", "/auth/google?next=%2Fhouses");
  await page.keyboard.press("Escape");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("the bottom nav keeps six big enough items on the narrowest phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Mobile Bottom Navigation" });
  const items = nav.locator("li");
  await expect(items).toHaveCount(6);
  const bar = (await nav.boundingBox())!;
  for (const item of await items.evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      const target = el.firstElementChild!.getBoundingClientRect();
      return { left: r.left, right: r.right, h: target.height };
    }),
  )) {
    expect(item.h).toBeGreaterThanOrEqual(44);
    expect(item.left).toBeGreaterThanOrEqual(bar.x);
    expect(item.right).toBeLessThanOrEqual(bar.x + bar.width);
  }
});

test("the sign-in link is a big enough target and there is no sign-out before sign-in", async ({
  page,
}) => {
  await page.goto("/account");
  const box = await page.getByRole("link", { name: "เข้าสู่ระบบ" }).boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
  await expect(page.getByRole("button", { name: "ออกจากระบบ" })).toHaveCount(0);
});

test.describe("signed in", () => {
  test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

  const ada = {
    id: "00000000-0000-4000-8000-000000000001",
    email: "ada@example.test",
    user_metadata: { full_name: "Ada Lovelace" },
  };

  test("the account page shows the name and signs out", async ({ page }) => {
    await fakeSignIn(page, url!, ada);
    await page.goto("/account");
    await expect(page.getByText("Ada Lovelace")).toBeVisible();
    await expect(page.getByText("ada@example.test")).toBeVisible();
    await expect(page.getByRole("link", { name: "ออเดอร์ของฉัน" })).toHaveAttribute(
      "href",
      "/shop/orders",
    );
    await page.getByRole("button", { name: "ออกจากระบบ" }).click();
    await expect(page.getByRole("link", { name: "เข้าสู่ระบบ" })).toBeVisible();
  });

  test("phones: the account tab reads บัญชี once signed in", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await fakeSignIn(page, url!, ada);
    await page.goto("/houses");
    const bottomNav = page.getByRole("navigation", { name: "Mobile Bottom Navigation" });
    await expect(bottomNav.getByRole("link", { name: "บัญชี" })).toHaveAttribute(
      "href",
      "/account",
    );
  });
});
