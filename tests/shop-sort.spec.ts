import { test, expect } from "@playwright/test";
import { sortProducts } from "../src/lib/shop/sort";
import type { ProductRow } from "../src/lib/shop/types";
import { loadSupabaseEnv } from "./helpers/env";
import { pick, pill } from "./helpers/pick";
import { skipWhenSamplesPresent } from "./helpers/samples";

function p(slug: string, price_satang: number): ProductRow {
  return {
    slug,
    title: slug,
    description: "",
    title_en: null,
    description_en: null,
    kind: "sticker",
    character_type: null,
    price_satang,
    stock_qty: 5,
    active: true,
    is_test: false,
    sort_order: 100,
    image_path: null,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  };
}

const slugs = (rows: ProductRow[]) => rows.map((r) => r.slug);

test("sortProducts: shelf keeps the order, prices sort both ways, ties keep shelf order", () => {
  const all = [p("a", 7900), p("b", 5900), p("c", 7900), p("d", 5900)];
  expect(slugs(sortProducts(all, "shelf"))).toEqual(["a", "b", "c", "d"]);
  expect(slugs(sortProducts(all, "price-asc"))).toEqual(["b", "d", "a", "c"]);
  expect(slugs(sortProducts(all, "price-desc"))).toEqual(["a", "c", "b", "d"]);
  expect(slugs(all)).toEqual(["a", "b", "c", "d"]);
});

const { url, key } = loadSupabaseEnv();

test.describe("shop sort", () => {
  test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

  test("the sort menu orders the cards by price and works with the search", async ({ page }) => {
    await skipWhenSamplesPresent();
    await page.goto("/shop");
    const prices = page.locator("main ul a[href^='/shop/']");
    const read = async () =>
      (await prices.allInnerTexts()).map((t) =>
        Number(/฿([\d,]+)/.exec(t)?.[1].replace(",", "") ?? NaN),
      );
    await pick(page, "เรียงตาม", "ราคาต่ำไปสูง");
    const asc = await read();
    expect(asc).toHaveLength(12);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    await pick(page, "เรียงตาม", "ราคาสูงไปต่ำ");
    const desc = await read();
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
    await page.getByRole("searchbox", { name: "ค้นหาสินค้า" }).fill("ถุงเท้า");
    await expect(prices).toHaveCount(1);
    await pick(page, "เรียงตาม", "แนะนำ");
    await expect(prices).toHaveCount(1);
  });

  test("the sort menu fits a 360px screen", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/shop");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
    await expect(pill(page, "เรียงตาม")).toBeVisible();
  });
});
