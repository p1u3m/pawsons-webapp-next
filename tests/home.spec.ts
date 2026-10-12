import { test, expect } from "@playwright/test";

test("home: headline and one primary button to the quiz, with a way to every friend", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 1, name: "A little place to be you." }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "ค้นหาเพื่อนของคุณ" })).toHaveAttribute(
    "href",
    "/quiz",
  );
  await expect(page.getByRole("link", { name: /ดูเพื่อนทั้งหมด/ })).toHaveAttribute(
    "href",
    "/characters",
  );
});

test("home: the page content links to no page that does not exist yet (only the menu does)", async ({
  page,
}) => {
  await page.goto("/");
  const hrefs = await page
    .locator("main a[href^='/']")
    .evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  for (const href of hrefs) expect(href, String(href)).not.toMatch(/^\/(contents|shop)/);
});

test("home: the text tile is a flat pastel tile, not a cream card on a ledge", async ({ page }) => {
  await page.goto("/");
  const tile = page.locator("section[aria-labelledby=home-title]");
  await expect(tile).toHaveCSS("background-color", "rgb(255, 247, 215)");
  // shadow-none paints transparent layers; what must be gone is the grey ledge colour.
  await expect(tile).not.toHaveCSS("box-shadow", /215, 211, 204/);
});

test("home: exactly one pattern tile and four chibis in a row", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".pattern-tile")).toHaveCount(1);
  await expect(page.locator("[data-chibi]")).toHaveCount(4);
  for (const chibi of await page.locator("[data-chibi]").all()) {
    await expect(chibi).toBeVisible();
    expect(await chibi.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(
      true,
    );
  }
});

test("the chibis really swap to other friends, with no console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().startsWith("Failed to load resource"))
      errors.push(m.text());
  });
  // The menu links /contents and /shop on purpose: they 404 until phases 3 and 4 add them.
  page.on("response", (r) => {
    if (r.status() >= 400 && !/\/(contents|shop)(\?|$)/.test(r.url()))
      errors.push(`${r.status()} ${r.url()}`);
  });
  await page.goto("/");
  const group = page.getByRole("img", { name: /^Pawsons:/ });
  const first = await group.getAttribute("aria-label");
  await expect.poll(() => group.getAttribute("aria-label"), { timeout: 12000 }).not.toBe(first);
  // Never an empty slot after a swap.
  await expect(page.locator("[data-chibi]")).toHaveCount(4);
  // Leave and come back: cleanup must not throw.
  await page.getByRole("link", { name: "ค้นหาเพื่อนของคุณ" }).click();
  await expect(page).toHaveURL(/\/quiz$/);
  await page.goBack();
  await expect(page.locator("[data-chibi]")).toHaveCount(4);
  expect(errors).toEqual([]);
});

test("reduced motion: the friends still swap, by fading only, with no movement", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const group = page.getByRole("img", { name: /^Pawsons:/ });
  const first = await group.getAttribute("aria-label");
  await expect.poll(() => group.getAttribute("aria-label"), { timeout: 12000 }).not.toBe(first);
  for (const chibi of await page.locator("[data-chibi]").all()) {
    const t = await chibi.evaluate((el) => getComputedStyle(el).transform);
    expect(["none", "matrix(1, 0, 0, 1, 0, 0)"]).toContain(t);
  }
});

test("home fits a phone: no sideways scroll at 360px and the houses sit in two columns", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  const lefts = await page
    .locator("section[aria-labelledby=houses-title] a[href^='/houses/']")
    .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().left));
  expect(new Set(lefts.map((x) => Math.round(x))).size).toBe(2);
});

test("home: sections for the steps, four houses, a sample share card and a second quiz link", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 2, name: "ง่าย ๆ แค่สามขั้น" })).toBeVisible();
  const houses = page.locator("section[aria-labelledby=houses-title] a[href^='/houses/']");
  await expect(houses).toHaveCount(4);
  await expect(houses.first()).toHaveAttribute("href", "/houses/lavender");
  await expect(page.getByRole("link", { name: /ดูทุกบ้าน/ })).toHaveAttribute("href", "/houses");
  await expect(page.getByRole("link", { name: "ดูผลตัวอย่าง" })).toHaveAttribute(
    "href",
    "/results/infp",
  );
  await expect(page.getByRole("link", { name: "เริ่มทำควิซ" })).toHaveAttribute("href", "/quiz");

  await expect(page.locator("h1")).toHaveCount(1);
});
