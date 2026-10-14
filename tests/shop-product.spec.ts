import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import { adminClient } from "./helpers/admin";
import { loadSupabaseEnv } from "./helpers/env";

const { url, key } = loadSupabaseEnv();
test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

const CART = "pawsons-cart-v1";
const prod = process.env.PW_PROD === "1";

test("product page: name, price, a way back, and the character", async ({ page }) => {
  await page.goto("/shop/kumo-eye-mask");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Kumo");
  await expect(page.getByText("฿199").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /กลับ/ })).toHaveAttribute("href", "/shop");
  await expect(page.locator("main a[href^='/characters/']")).toHaveCount(1);
});

test("product page: adding puts the exact quantity in the cart", async ({ page }) => {
  await page.goto("/shop/kumo-eye-mask");
  await page.getByRole("button", { name: "เพิ่มจำนวน" }).click({ force: true });
  await expect(page.getByRole("group", { name: "จำนวน" }).locator("output")).toHaveText("2");
  await page.getByRole("button", { name: "ใส่ตะกร้า" }).click();
  await expect(page.getByText("ใส่ตะกร้าแล้ว")).toBeVisible();
  expect(await page.evaluate((k) => localStorage.getItem(k), CART)).toBe(
    JSON.stringify([{ slug: "kumo-eye-mask", quantity: 2 }]),
  );
  await expect(page.getByRole("link", { name: "ตะกร้า 2 ชิ้น" })).toBeVisible();
});

test("product page: the quantity stops at 10 and at what the cart already holds", async ({
  page,
}) => {
  await page.addInitScript(
    (k) => localStorage.setItem(k, JSON.stringify([{ slug: "kumo-eye-mask", quantity: 4 }])),
    CART,
  );
  await page.goto("/shop/kumo-eye-mask");
  const output = page.getByRole("group", { name: "จำนวน" }).locator("output");
  for (let i = 0; i < 12; i++)
    await page.getByRole("button", { name: "เพิ่มจำนวน" }).click({ force: true });
  await expect(output).toHaveText("6");
  await page.getByRole("button", { name: "ใส่ตะกร้า" }).click();
  expect(await page.evaluate((k) => localStorage.getItem(k), CART)).toBe(
    JSON.stringify([{ slug: "kumo-eye-mask", quantity: 10 }]),
  );
  await expect(page.getByText("มีในตะกร้าครบจำนวนที่ซื้อได้แล้ว")).toBeVisible();
  await expect(page.getByRole("button", { name: "ใส่ตะกร้า" })).toHaveCount(0);
});

test("product page: a sold out product says so and offers no button", async ({ page }) => {
  const admin = adminClient();
  test.skip(!admin, "needs SUPABASE_SERVICE_ROLE_KEY to create a sold out product");
  const slug = `e2e-soldout-${randomUUID().slice(0, 8)}`;
  await admin!.from("shop_products").insert({
    slug,
    title: "E2E sold out",
    kind: "sticker",
    price_satang: 5900,
    stock_qty: 0,
    is_test: true,
  });
  try {
    await page.goto(`/shop/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("E2E sold out");
    await expect(page.getByText("สินค้าหมด", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "ใส่ตะกร้า" })).toHaveCount(0);
  } finally {
    await admin!.from("shop_products").delete().eq("slug", slug);
  }
});

for (const bad of ["no-such-product", "Bad_Slug", "cart-x", "-start", "a".repeat(61)]) {
  test(`product page: a slug that cannot be sold answers 404: /shop/${bad.slice(0, 20)}`, async ({
    page,
  }) => {
    const response = await page.goto(`/shop/${bad}`);
    // A production server answers 404; the dev server streams every page, so there we check the page.
    if (prod) expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "ดูเหมือนเราจะหลงทางนิดหน่อย" })).toBeVisible();
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).not.toHaveCount(0);
  });
}

test("product page: other products to look at, never the same one", async ({ page }) => {
  await page.goto("/shop/kumo-eye-mask");
  const section = page.getByRole("region", { name: "สินค้าอื่นที่น่าสนใจ" });
  await expect(section).toBeVisible();
  const links = section.locator("a[href^='/shop/']");
  const count = await links.count();
  expect(count).toBeGreaterThanOrEqual(1);
  expect(count).toBeLessThanOrEqual(4);
  for (const href of await links.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
    expect(href).not.toBe("/shop/kumo-eye-mask");
  }
});
