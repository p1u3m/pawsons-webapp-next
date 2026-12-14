import { test, expect } from "@playwright/test";

const routes = [
  "/",
  "/map",
  "/together",
  "/characters/infp",
  "/characters/intj",
  "/houses/clover",
  "/quiz",
  "/results/infp",
  "/results/esfp",
  "/share/infp",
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
  for (const route of ["/nope", "/characters/nope", "/houses/nope", "/results/nope"]) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(404);
    await expect(page.getByRole("link", { name: "กลับหน้าแรก" }).first()).toBeVisible();
  }
});

test("main navigation has four tabs and reaches the map and together pages", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main Navigation" });
  await expect(nav.getByRole("link")).toHaveCount(4);
  await nav.getByRole("link", { name: "แผนที่" }).click();
  await expect(page).toHaveURL(/\/map$/);
  await expect(nav.getByRole("link", { name: "แผนที่" })).toHaveAttribute("aria-current", "page");
  await nav.getByRole("link", { name: "กับคนอื่น" }).click();
  await expect(page).toHaveURL(/\/together$/);
});

test("the old list pages and hidden systems send visitors on", async ({ page }) => {
  for (const [from, to] of [
    ["/characters", /\/map$/],
    ["/houses", /\/map$/],
    ["/collectibles", /\/$/],
    ["/shop/coins", /\/shop$/],
  ] as const) {
    await page.goto(from);
    await expect(page, from).toHaveURL(to);
  }
});

test("the profile menu holds the shop and the language", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "เปิดเมนูของฉัน" }).click();
  const menu = page.getByRole("dialog", { name: "เมนู" });
  await expect(menu.getByRole("link", { name: /ร้านค้า/ })).toBeVisible();
  await expect(menu.getByRole("group", { name: "ภาษา" })).toBeVisible();
});
