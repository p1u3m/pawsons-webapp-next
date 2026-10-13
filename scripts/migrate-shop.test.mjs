import assert from "node:assert/strict";
import { test } from "node:test";
import { mapProduct, oldImageUrl, shouldMigrateProduct } from "./lib/migrate-shop.mjs";

const old = {
  slug: "infp-sticker",
  title: "INFP · Sticker",
  description: "สติกเกอร์เพื่อนตัวน้อย",
  kind: "sticker",
  character_type: "INFP",
  price_satang: 5900,
  stock_qty: 25,
  active: true,
  is_test: true,
  sort_order: 10,
  created_at: "2026-09-29T00:00:00Z",
  updated_at: "2026-09-29T00:00:00Z",
  image_path: "infp-sticker/1790671892255.jpg",
};

test("only active products that cost at least 10 baht are moved", () => {
  assert.equal(shouldMigrateProduct(old), true);
  assert.equal(shouldMigrateProduct({ ...old, active: false }), false);
  assert.equal(shouldMigrateProduct({ ...old, price_satang: 900 }), false);
  assert.equal(shouldMigrateProduct({ ...old, price_satang: null }), false);
});

test("mapProduct keeps the shop columns and drops the old timestamps", () => {
  assert.deepEqual(mapProduct(old), {
    slug: "infp-sticker",
    title: "INFP · Sticker",
    description: "สติกเกอร์เพื่อนตัวน้อย",
    kind: "sticker",
    character_type: "INFP",
    price_satang: 5900,
    stock_qty: 25,
    active: true,
    is_test: true,
    sort_order: 10,
    image_path: "infp-sticker/1790671892255.jpg",
  });
});

test("a product without text or a picture gets safe defaults", () => {
  const mapped = mapProduct({
    ...old,
    description: null,
    character_type: null,
    sort_order: null,
    image_path: null,
    is_test: undefined,
  });
  assert.equal(mapped.description, "");
  assert.equal(mapped.character_type, null);
  assert.equal(mapped.sort_order, 100);
  assert.equal(mapped.image_path, null);
  assert.equal(mapped.is_test, true);
});

test("oldImageUrl points into the old shop-images bucket", () => {
  assert.equal(
    oldImageUrl("https://old.supabase.co", "infp-sticker/1.jpg"),
    "https://old.supabase.co/storage/v1/object/public/shop-images/infp-sticker/1.jpg",
  );
});
