import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SAMPLE_POST_PREFIX,
  SAMPLE_PRODUCT_PREFIX,
  isSamplePost,
  isSampleProduct,
  sampleProducts,
  samplePosts,
} from "./lib/sample-listings.mjs";

test("sample products are marked, unique, valid and cannot be bought for real", () => {
  const rows = sampleProducts();
  assert.equal(rows.length, 24);
  assert.equal(new Set(rows.map((r) => r.slug)).size, 24);
  for (const r of rows) {
    assert.ok(r.slug.startsWith(SAMPLE_PRODUCT_PREFIX));
    assert.match(r.slug, /^[a-z0-9][a-z0-9-]{0,59}$/);
    assert.equal(r.is_test, true);
    assert.equal(r.image_path, null);
    assert.ok(r.price_satang >= 1000 && r.price_satang <= 10000000);
    assert.ok(["sticker", "postcard"].includes(r.kind));
    assert.match(r.character_type, /^[EI][SN][TF][JP]$/);
    assert.ok(r.title.length >= 1 && r.title.length <= 80);
    assert.ok(r.stock_qty > 0);
    assert.equal(r.active, true);
  }
  assert.ok(rows.some((r) => r.kind === "sticker") && rows.some((r) => r.kind === "postcard"));
});

test("sample posts carry the marker, use the given categories, and mix languages", () => {
  const rows = samplePosts(["situation", "quote"]);
  assert.equal(rows.length, 14);
  for (const r of rows) {
    assert.ok(r.title.startsWith(SAMPLE_POST_PREFIX));
    assert.ok(["situation", "quote"].includes(r.category));
    assert.equal(r.cover_image_url, null);
    assert.match(r.character_type, /^[EI][SN][TF][JP]$/);
    assert.ok(["th", "en"].includes(r.language));
  }
  assert.ok(rows.some((r) => r.language === "th") && rows.some((r) => r.language === "en"));
});

test("samplePosts needs at least one category", () => {
  assert.throws(() => samplePosts([]), /categor/);
});

test("only rows with the marker count as samples, so real rows are never removed", () => {
  assert.equal(isSampleProduct({ slug: "sample-3", is_test: true }), true);
  assert.equal(isSampleProduct({ slug: "sample-3", is_test: false }), false);
  assert.equal(isSampleProduct({ slug: "infp-sticker", is_test: true }), false);
  assert.equal(isSamplePost({ title: "[ตัวอย่าง] เรื่องที่ 1" }), true);
  assert.equal(isSamplePost({ title: "เรื่องจริง [ตัวอย่าง]" }), false);
  assert.equal(isSamplePost({ title: "" }), false);
});
