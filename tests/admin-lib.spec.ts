import { test, expect } from "@playwright/test";
import { toCsv } from "../src/lib/admin/csv";
import { parseDiscountInput, parseDiscountLimits } from "../src/lib/admin/discount-input";
import { parseProductInput } from "../src/lib/admin/product-input";

function form(fields: Record<string, string | string[]>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    for (const v of Array.isArray(value) ? value : [value]) data.append(key, v);
  }
  return data;
}

const product = {
  slug: "kumo-mug-2",
  title: "Kumo Mug",
  description: "แก้วใบโปรด",
  title_en: "Kumo mug",
  description_en: "  ",
  kind: "mug",
  character_type: "infp",
  price: "59",
  stock: "3",
  sort_order: "10",
  active: "on",
  image_path: "kumo-mug-2/1.jpg",
  extra: ["kumo-mug-2/2.jpg", "", "kumo-mug-2/3.jpg"],
};

test("a product form becomes satang, a known type and the extra pictures in order", () => {
  const result = parseProductInput(form(product), { isNew: true });
  expect(result).toEqual({
    ok: true,
    value: {
      slug: "kumo-mug-2",
      title: "Kumo Mug",
      description: "แก้วใบโปรด",
      title_en: "Kumo mug",
      description_en: null,
      kind: "mug",
      character_type: "INFP",
      price_satang: 5900,
      stock_qty: 3,
      sort_order: 10,
      active: true,
      image_path: "kumo-mug-2/1.jpg",
      extra: ["kumo-mug-2/2.jpg", "kumo-mug-2/3.jpg"],
    },
  });
});

test("satang prices, no character and an unticked box", () => {
  const result = parseProductInput(
    form({ ...product, price: "59.50", character_type: "", active: [] }),
    { isNew: false },
  );
  expect(result.ok && result.value.price_satang).toBe(5950);
  expect(result.ok && result.value.character_type).toBeNull();
  expect(result.ok && result.value.active).toBe(false);
  expect(result.ok && "slug" in result.value && result.value.slug).toBeFalsy();
});

test("a product form refuses what the shop cannot sell", () => {
  const bad = (over: Record<string, string>, isNew = true) =>
    parseProductInput(form({ ...product, ...over }), { isNew });
  expect(bad({ price: "5" })).toEqual({
    ok: false,
    error: "ราคาต้องอยู่ระหว่าง 10 ถึง 100,000 บาท",
  });
  expect(bad({ price: "abc" }).ok).toBe(false);
  expect(bad({ price: "59.555" }).ok).toBe(false);
  expect(bad({ stock: "-1" }).ok).toBe(false);
  expect(bad({ stock: "1.5" }).ok).toBe(false);
  expect(bad({ title: "  " }).ok).toBe(false);
  expect(bad({ slug: "Bad Slug" }).ok).toBe(false);
  expect(bad({ slug: "cart" }).ok).toBe(false);
  expect(bad({ kind: "weapon" }).ok).toBe(false);
  expect(bad({ title_en: "x".repeat(81) }).ok).toBe(false);
  expect(bad({ character_type: "ABCD" }).ok).toBe(false);
});

test("a discount form: percent, baht to satang, uses and the end of the expiry day in Bangkok", () => {
  expect(
    parseDiscountInput(
      form({ code: " summer10 ", kind: "percent", value: "10", max_uses: "", expires: "" }),
    ),
  ).toEqual({
    ok: true,
    value: { code: "SUMMER10", kind: "percent", value: 10, max_uses: null, expires_at: null },
  });
  expect(
    parseDiscountInput(
      form({
        code: "BAHT50",
        kind: "amount",
        value: "50.5",
        max_uses: "20",
        expires: "2026-12-31",
      }),
    ),
  ).toEqual({
    ok: true,
    value: {
      code: "BAHT50",
      kind: "amount",
      value: 5050,
      max_uses: 20,
      expires_at: "2026-12-31T23:59:59+07:00",
    },
  });
});

test("a discount form refuses codes the shop cannot use", () => {
  const bad = (over: Record<string, string>) =>
    parseDiscountInput(form({ code: "OK123", kind: "percent", value: "10", ...over })).ok;
  expect(bad({ code: "ab" })).toBe(false);
  expect(bad({ code: "HAS SPACE" })).toBe(false);
  expect(bad({ value: "0" })).toBe(false);
  expect(bad({ value: "101" })).toBe(false);
  expect(bad({ value: "12.5" })).toBe(false);
  expect(bad({ kind: "amount", value: "0.5" })).toBe(false);
  expect(bad({ kind: "free" })).toBe(false);
  expect(bad({ max_uses: "0" })).toBe(false);
  expect(bad({ expires: "31/12/2026" })).toBe(false);
});

test("CSV: quotes, line breaks, Excel's Thai and formula-looking cells", () => {
  const csv = toCsv([
    ["ออเดอร์", "ยอด"],
    ['say "hi", ok', 59],
    ["บรรทัด 1\nบรรทัด 2", null],
    ["=HYPERLINK(1)", "+1", "-2", "@a"],
  ]);
  expect(csv.startsWith("﻿")).toBe(true);
  expect(csv.slice(1).split("\r\n")).toEqual([
    "ออเดอร์,ยอด",
    '"say ""hi"", ok",59',
    '"บรรทัด 1\nบรรทัด 2",',
    "'=HYPERLINK(1),'+1,'-2,'@a",
  ]);
});

test("a code's limits: blank means no limit, the last day runs to midnight in Bangkok", () => {
  expect(parseDiscountLimits(form({ max_uses: "", expires: "" }))).toEqual({
    ok: true,
    value: { max_uses: null, expires_at: null },
  });
  expect(parseDiscountLimits(form({ max_uses: "5", expires: "2026-12-31" }))).toEqual({
    ok: true,
    value: { max_uses: 5, expires_at: "2026-12-31T23:59:59+07:00" },
  });
  expect(parseDiscountLimits(form({ max_uses: "0" })).ok).toBe(false);
  expect(parseDiscountLimits(form({ expires: "31/12/2026" })).ok).toBe(false);
});
