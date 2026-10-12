import { test, expect } from "@playwright/test";

test("home: headline, one primary button to the quiz, four destinations", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "A little place to be you." })).toBeVisible();
  await expect(page.getByRole("link", { name: "ค้นหาเพื่อนของคุณ" })).toHaveAttribute("href", "/quiz");
  const dest = page.getByRole("navigation", { name: "สำรวจหน้าอื่นใน Pawsons" }).getByRole("link");
  await expect(dest).toHaveCount(4);
  await expect(dest.nth(0)).toHaveAttribute("href", "/characters");
  await expect(dest.nth(1)).toHaveAttribute("href", "/houses");
  await expect(dest.nth(2)).toHaveAttribute("href", "/contents");
  await expect(dest.nth(3)).toHaveAttribute("href", "/shop");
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
    expect(await chibi.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  }
});

test("the chibis really swap to other friends, with no console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // Failed requests are checked below: /contents and /shop 404 until phases 3 and 4 add them.
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().startsWith("Failed to load resource")) errors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400 && !/\/(contents|shop)(\?|$)/.test(r.url())) errors.push(`${r.status()} ${r.url()}`);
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

test("reduced motion: one still set of friends, no swap and no movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const group = page.getByRole("img", { name: /^Pawsons:/ });
  const first = await group.getAttribute("aria-label");
  await page.waitForTimeout(5000);
  expect(await group.getAttribute("aria-label")).toBe(first);
  for (const chibi of await page.locator("[data-chibi]").all()) {
    await expect(chibi).toHaveCSS("opacity", "1");
    const t = await chibi.evaluate((el) => getComputedStyle(el).transform);
    expect(["none", "matrix(1, 0, 0, 1, 0, 0)"]).toContain(t);
  }
});

test("the swap can be paused and resumed with a button", async ({ page }) => {
  await page.goto("/");
  const pause = page.getByRole("button", { name: "หยุดการสลับตัวละคร" });
  await expect(pause).toBeVisible();
  const box = await pause.boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
  await pause.click();
  const group = page.getByRole("img", { name: /^Pawsons:/ });
  const held = await group.getAttribute("aria-label");
  await page.waitForTimeout(5000);
  expect(await group.getAttribute("aria-label")).toBe(held);
  await page.getByRole("button", { name: "เล่นการสลับตัวละครต่อ" }).click();
  await expect.poll(() => group.getAttribute("aria-label"), { timeout: 12000 }).not.toBe(held);
});

test("home fits a phone: tiles in two columns, no sideways scroll at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const nav = page.getByRole("navigation", { name: "สำรวจหน้าอื่นใน Pawsons" });
  const lefts = await nav.getByRole("link").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().left));
  expect(new Set(lefts.map((x) => Math.round(x))).size).toBe(2);
});

test("home: sections for the steps, four houses, a sample share card and a second quiz link", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 2, name: "ง่าย ๆ แค่สามขั้น" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Pawsons โดยสังเขป" }).getByRole("listitem")).toHaveCount(3);
  const houses = page.locator("section[aria-labelledby=houses-title] a");
  await expect(houses).toHaveCount(4);
  await expect(houses.first()).toHaveAttribute("href", "/houses/lavender");
  await expect(page.getByRole("link", { name: "ดูผลตัวอย่าง" })).toHaveAttribute("href", "/results/infp");
  await expect(page.getByRole("link", { name: "เริ่มทำควิซ" })).toHaveAttribute("href", "/quiz");
 
  await expect(page.locator("h1")).toHaveCount(1);
});
