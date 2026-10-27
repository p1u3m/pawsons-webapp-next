import { test, expect } from "@playwright/test";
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
  expect(bad({ character_type: "ABCD" }).ok).toBe(false);
});
