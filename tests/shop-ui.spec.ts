import { test, expect } from "@playwright/test";
import { loadSupabaseEnv } from "./helpers/env";
import { pick, pill } from "./helpers/pick";
import { skipWhenSamplesPresent } from "./helpers/samples";

const { url, key } = loadSupabaseEnv();
test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

test("shop: one h1, twelve products on the first page, each with a price and a link to its page", async ({
  page,
}) => {
  await skipWhenSamplesPresent();
  await page.goto("/shop");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  const cards = page.locator("main ul a[href^='/shop/']");
  await expect(cards).toHaveCount(12);
  for (const href of await cards.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
    expect(href).toMatch(/^\/shop\/[a-z0-9][a-z0-9-]*$/);
  }
  await expect(cards.first()).toContainText("฿");
});

test("shop: the category pill filters the list and the count follows", async ({ page }) => {
  await skipWhenSamplesPresent();
  await page.goto("/shop");
  const cards = page.locator("main ul a[href^='/shop/']");
  const count = page.getByRole("status").filter({ hasText: "รายการ" });
  await expect(pill(page, "หมวด")).toHaveAccessibleName("หมวด: ทั้งหมด");
  await expect(count).toHaveText("28 รายการ");
  await pick(page, "หมวด", "ตุ๊กตา");
  await expect(cards).toHaveCount(2);
  await expect(count).toHaveText("2 รายการ");
  await pick(page, "หมวด", "แก้วมัค");
  await expect(cards).toHaveCount(1);
  await pick(page, "หมวด", "ทั้งหมด");
  await expect(cards).toHaveCount(12);
});

test("shop: on a phone the category pill opens a sheet from the bottom", async ({ page }) => {
  await skipWhenSamplesPresent();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/shop");
  await pill(page, "หมวด").click();
  const sheet = page.getByRole("dialog", { name: "หมวด" });
  await expect(sheet).toBeVisible();
  await sheet.getByRole("radio", { name: "ตุ๊กตา", exact: true }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole("status").filter({ hasText: "รายการ" })).toHaveText("2 รายการ");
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
