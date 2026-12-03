import { test, expect } from "@playwright/test";
import { pickRecommended } from "../src/lib/shop/recommend";
import type { ProductRow } from "../src/lib/shop/types";

function p(slug: string, over: Partial<ProductRow> = {}): ProductRow {
  return {
    slug,
    title: slug,
    description: "",
    title_en: null,
    description_en: null,
    kind: "sticker",
    character_type: null,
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

const slugs = (rows: ProductRow[]) => rows.map((r) => r.slug);

test("same character first, then same kind, then shelf order", () => {
  const current = p("infp-sticker", { character_type: "INFP", kind: "sticker" });
  const all = [
    p("a-other", { character_type: "ESTJ", kind: "postcard" }),
    p("b-kind", { character_type: "ESTJ", kind: "sticker" }),
    p("infp-postcard", { character_type: "INFP", kind: "postcard" }),
    current,
    p("c-kind", { character_type: "ENFP", kind: "sticker" }),
    p("d-other", { character_type: "ESTJ", kind: "postcard" }),
  ];
  expect(slugs(pickRecommended(current, all))).toEqual([
    "infp-postcard",
    "b-kind",
    "c-kind",
    "a-other",
  ]);
});

test("never the product itself, a sold-out product or an inactive one", () => {
  const current = p("x");
  const all = [
    current,
    p("gone", { stock_qty: 0 }),
    p("off", { active: false }),
    p("ok-1"),
    p("ok-2"),
  ];
  expect(slugs(pickRecommended(current, all))).toEqual(["ok-1", "ok-2"]);
});

test("at most four by default, and the count can be changed", () => {
  const current = p("x");
  const all = [current, ...["a", "b", "c", "d", "e", "f"].map((s) => p(s))];
  expect(pickRecommended(current, all)).toHaveLength(4);
  expect(pickRecommended(current, all, 2)).toHaveLength(2);
});

test("nothing else to sell gives an empty list, and the order is stable", () => {
  const current = p("x");
  expect(pickRecommended(current, [current])).toEqual([]);
  expect(pickRecommended(current, [])).toEqual([]);
  const all = [current, p("a"), p("b"), p("c")];
  expect(slugs(pickRecommended(current, all))).toEqual(slugs(pickRecommended(current, all)));
});

test("a product with no character is ranked by kind only", () => {
  const current = p("x", { character_type: null, kind: "postcard" });
  const all = [
    current,
    p("s", { kind: "sticker", character_type: "INFP" }),
    p("pc", { kind: "postcard" }),
  ];
  expect(slugs(pickRecommended(current, all))).toEqual(["pc", "s"]);
});
