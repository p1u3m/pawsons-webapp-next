import { test, expect } from "@playwright/test";
import { loadSupabaseEnv } from "./helpers/env";
import { samplesPresent } from "./helpers/samples";

const { url, key } = loadSupabaseEnv();
test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

test.beforeEach(async () => {
  test.skip(
    await samplesPresent(),
    "sample listings are on: run node scripts/seed-sample-listings.mjs --remove --apply",
  );
});

test("shop: one h1, eight products, each with a price and a link to its page", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  const cards = page.locator("main ul a[href^='/shop/']");
  await expect(cards).toHaveCount(8);
  for (const href of await cards.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
    expect(href).toMatch(/^\/shop\/[a-z0-9][a-z0-9-]*$/);
  }
  await expect(cards.first()).toContainText("฿");
});

test("shop: the kind chips filter the list and the count follows", async ({ page }) => {
  await page.goto("/shop");
  const cards = page.locator("main ul a[href^='/shop/']");
  const all = page.getByRole("button", { name: "ทั้งหมด", exact: true });
  const count = page.getByRole("status").filter({ hasText: "รายการ" });
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await expect(count).toHaveText("8 รายการ");
  await page.getByRole("button", { name: "สติ๊กเกอร์" }).click();
  await expect(cards).toHaveCount(4);
  await expect(count).toHaveText("4 รายการ");
  await expect(page.getByRole("button", { name: "สติ๊กเกอร์" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(all).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "โปสการ์ด" }).click();
  await expect(cards).toHaveCount(4);
  await all.click();
  await expect(cards).toHaveCount(8);
});

test("shop: pictures load and the page never scrolls sideways at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/shop");
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
  });
  await page.waitForTimeout(500);
  const broken = await page
    .locator("main ul img")
    .evaluateAll(
      (imgs) =>
        imgs.filter(
          (i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth === 0,
        ).length,
    );
  expect(broken).toBe(0);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("shop: the cart link says how many pieces are in the cart", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "pawsons-cart-v1",
      JSON.stringify([
        { slug: "infp-sticker", quantity: 2 },
        { slug: "intp-postcard", quantity: 1 },
      ]),
    ),
  );
  await page.goto("/shop");
  await expect(page.getByRole("link", { name: "ตะกร้า 3 ชิ้น" })).toHaveAttribute(
    "href",
    "/shop/cart",
  );
});

test("design page: a sold out product and one without a picture read clearly", async ({ page }) => {
  await page.goto("/design");
  const soldOut = page.getByTestId("product-card-soldout");
  await expect(soldOut).toBeVisible();
  await expect(soldOut.getByText("หมด", { exact: true })).toBeVisible();
  const noPicture = page.getByTestId("product-card-nopicture");
  await expect(noPicture.locator("img")).toHaveCount(0);
  await expect(noPicture.locator("[data-placeholder] svg")).toBeVisible();
  await expect(noPicture.getByText("ทดสอบ")).toBeVisible();
});
