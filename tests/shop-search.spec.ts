import { test, expect } from "@playwright/test";
import { matchesQuery } from "../src/lib/shop/search";
import type { ProductRow } from "../src/lib/shop/types";
import { loadSupabaseEnv } from "./helpers/env";
import { pick } from "./helpers/pick";
import { skipWhenSamplesPresent } from "./helpers/samples";

function p(over: Partial<ProductRow> = {}): ProductRow {
  return {
    slug: "infp-sticker",
    title: "INFP · Sticker",
    description: "สติกเกอร์เพื่อนตัวน้อย",
    title_en: null,
    description_en: null,
    kind: "sticker",
    character_type: "INFP",
    price_satang: 5900,
    stock_qty: 5,
    active: true,
    is_test: false,
    sort_order: 100,
    image_path: null,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...over,
  };
}

test("matchesQuery: title, character, Thai kind and description; any case; every word", () => {
  const row = p();
  expect(matchesQuery(row, "")).toBe(true);
  expect(matchesQuery(row, "   ")).toBe(true);
  expect(matchesQuery(row, "infp")).toBe(true);
  expect(matchesQuery(row, "  StIcKeR ")).toBe(true);
  expect(matchesQuery(row, "สติ๊กเกอร์")).toBe(true);
  expect(matchesQuery(row, "เพื่อนตัวน้อย")).toBe(true);
  expect(matchesQuery(row, "infp สติ๊กเกอร์")).toBe(true);
  expect(matchesQuery(row, "infp โปสการ์ด")).toBe(false);
  expect(matchesQuery(row, "esfj")).toBe(false);
  const postcard = p({ character_type: null, kind: "postcard", title: "x", description: "" });
  expect(matchesQuery(postcard, "โปสการ์ด")).toBe(true);
});

const { url, key } = loadSupabaseEnv();

test.describe("shop search box", () => {
  test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

  test("typing filters the list, works with the category, and can be cleared", async ({ page }) => {
    await skipWhenSamplesPresent();
    await page.goto("/shop");
    const cards = page.locator("main ul a[href^='/shop/']");
    const count = page.getByRole("status").filter({ hasText: "รายการ" });
    const box = page.getByRole("searchbox", { name: "ค้นหาสินค้า" });
    await expect(cards).toHaveCount(12);
    await box.fill("infp");
    await expect(cards).toHaveCount(4);
    await expect(count).toHaveText("4 รายการ");
    await box.fill("");
    await expect(cards).toHaveCount(12);
    await pick(page, "หมวด", "ตุ๊กตา");
    await box.fill("แก้วมัค");
    await expect(cards).toHaveCount(0);
    await expect(page.getByText("ไม่พบสินค้าที่ค้นหา")).toBeVisible();
    await page.getByRole("button", { name: "ล้างการค้นหา" }).click();
    await expect(box).toHaveValue("");
    await expect(cards).toHaveCount(12);
    await box.fill("esfj");
    await page.getByRole("button", { name: "ล้างคำค้น" }).click();
    await expect(box).toHaveValue("");
    await expect(cards).toHaveCount(12);
  });

  test("the search box fits a 360px screen", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/shop");
    const box = await page.getByRole("searchbox", { name: "ค้นหาสินค้า" }).boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x + box!.width).toBeLessThanOrEqual(360);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
  });
});
