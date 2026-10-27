import { test, expect } from "@playwright/test";
import { useAdminAndMember } from "./helpers/test-admin";
import { signInBrowser } from "./helpers/test-user";

const users = useAdminAndMember();
const ADMIN_PAGES = [
  "/admin",
  "/admin/orders",
  "/admin/products",
  "/admin/products/new",
  "/admin/contents",
  "/admin/contents/new",
  "/admin/members",
  "/admin/discounts",
];

test("a visitor who is not signed in is sent to sign in", async ({ page }) => {
  const response = await page.request.get("/admin", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers().location).toContain("/auth/google?next=%2Fadmin");
});

test("a member is sent back to the home page", async ({ page, context }) => {
  await signInBrowser(context, users.member!);
  await page.goto("/admin/orders");
  await expect(page).toHaveURL("/");
});

test("an admin sees the overview in the admin shell", async ({ page, context }) => {
  await signInBrowser(context, users.admin!);
  await page.goto("/admin");
  await expect(page.getByRole("heading", { level: 1, name: "ภาพรวม" })).toBeVisible();
  const nav = page.getByRole("navigation", { name: "เมนูแอดมิน" });
  for (const name of ["ภาพรวม", "ออเดอร์", "สินค้า", "โพสต์", "สมาชิก", "โค้ดส่วนลด"]) {
    await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await expect(page.getByTestId("stat-to_ship")).toBeVisible();
  await expect(page.locator('nav[aria-label="Main Navigation"]')).toHaveCount(0);
  await expect(page.locator("footer")).toHaveCount(0);
  const font = await page.evaluate(
    () => getComputedStyle(document.querySelector("[data-admin]")!).fontFamily,
  );
  expect(font).toContain("LINE Seed");
});

test("the admin pages fit a 375px phone", async ({ page, context }) => {
  await signInBrowser(context, users.admin!);
  await page.setViewportSize({ width: 375, height: 800 });
  for (const path of ADMIN_PAGES) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("the account menu links to the admin area for admins only", async ({ page, context }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await signInBrowser(context, users.member!);
  await page.goto("/contents");
  await page
    .getByRole("button", { name: /^บัญชีของ/ })
    .first()
    .click();
  await expect(page.getByRole("menuitem", { name: "ออกจากระบบ" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "จัดการเว็บ" })).toHaveCount(0);

  await context.clearCookies();
  await signInBrowser(context, users.admin!);
  await page.goto("/contents");
  await page
    .getByRole("button", { name: /^บัญชีของ/ })
    .first()
    .click();
  await page.getByRole("menuitem", { name: "จัดการเว็บ" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "ภาพรวม" })).toBeVisible();
});
