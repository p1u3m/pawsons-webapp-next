import { test, expect } from "@playwright/test";
import { loadSupabaseEnv } from "./helpers/env";
import { createTestUser, deleteTestUser, signInBrowser, type TestUser } from "./helpers/test-user";

const { url, key } = loadSupabaseEnv();
test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

test("shop: the head has a link to my orders next to the cart", async ({ page }) => {
  await page.goto("/shop");
  const link = page.getByRole("link", { name: "ออเดอร์ของฉัน" });
  await expect(link).toHaveAttribute("href", "/shop/orders");
  await expect(page.getByRole("link", { name: /ตะกร้า/ })).toBeVisible();
});

test("shop: the head stays inside the screen at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/shop");
  await expect(page.getByRole("link", { name: "ออเดอร์ของฉัน" })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test.describe("signed in", () => {
  let user: TestUser | null = null;
  let setupError = "";
  test.beforeAll(async () => {
    try {
      user = await createTestUser();
    } catch (error) {
      setupError = String(error);
    }
  });
  test.afterAll(async () => {
    if (user) await deleteTestUser(user);
  });
  test.beforeEach(() => {
    test.skip(Boolean(setupError), setupError);
  });

  test("the profile menu on desktop has my orders above sign out, and it opens the page", async ({
    page,
    context,
  }) => {
    await signInBrowser(context, user!);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.getByRole("button", { name: /บัญชีของ/ }).click();
    const items = page.getByRole("menuitem");
    await expect(items.nth(0)).toHaveText("ออเดอร์ของฉัน");
    await expect(items.nth(1)).toHaveText("ออกจากระบบ");
    await items.nth(0).click();
    await expect(page).toHaveURL(/\/shop\/orders$/);
    await expect(page.getByRole("heading", { level: 1, name: "ออเดอร์ของฉัน" })).toBeVisible();
  });

  test("the profile menu on a phone has my orders too", async ({ page, context }) => {
    await signInBrowser(context, user!);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Mobile Bottom Navigation" })
      .getByRole("button")
      .click();
    await page.getByRole("menuitem", { name: "ออเดอร์ของฉัน" }).click();
    await expect(page).toHaveURL(/\/shop\/orders$/);
  });
});
