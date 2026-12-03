import { test, expect } from "@playwright/test";

const routes = [
  "/",
  "/characters",
  "/characters/infp",
  "/characters/intj",
  "/houses",
  "/houses/clover",
  "/quiz",
  "/results/infp",
  "/results/esfp",
  "/share/infp",
  "/collectibles",
  "/collectibles/infp",
  "/shop/coins",
  "/shop/coins/room",
];

test("every public route renders at four widths with one h1 and no sideways scroll", async ({
  page,
}) => {
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      await expect(page.locator("main h1").first(), `${width} ${route}`).toBeVisible();
      expect(await page.locator("main h1").count(), `${width} ${route} h1`).toBe(1);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${width} ${route}`).toBeLessThanOrEqual(0);
    }
  }
  expect(errors).toEqual([]);
});

test("not-found pages keep the navigation and a way home", async ({ page }) => {
  for (const route of [
    "/nope",
    "/characters/nope",
    "/houses/nope",
    "/results/nope",
    "/collectibles/nope",
  ]) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(404);
    await expect(page.getByRole("link", { name: "กลับหน้าแรก" }).first()).toBeVisible();
  }
});

test("main navigation reaches characters and houses", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main Navigation" });
  await nav.getByRole("link", { name: "ตัวละคร" }).click();
  await expect(page).toHaveURL(/\/characters$/);
  await expect(nav.getByRole("link", { name: "ตัวละคร" })).toHaveAttribute("aria-current", "page");
  await nav.getByRole("link", { name: "บ้าน", exact: true }).click();
  await expect(page).toHaveURL(/\/houses$/);
});
