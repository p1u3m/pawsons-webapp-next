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

test("only rows that are exactly what the script made count as samples", () => {
  const first = sampleProducts()[0];
  assert.equal(isSampleProduct({ slug: first.slug, is_test: true }), true);
  assert.equal(isSampleProduct({ slug: first.slug, is_test: false }), false);
  assert.equal(isSampleProduct({ slug: "infp-sticker", is_test: true }), false);
  const post = samplePosts(["situation"])[0];
  assert.equal(isSamplePost({ title: post.title, body_1: post.body_1 }), true);
  assert.equal(isSamplePost({ title: "เรื่องจริง [ตัวอย่าง]", body_1: post.body_1 }), false);
  assert.equal(isSamplePost({ title: "", body_1: "" }), false);
});

import { productsToInsert, safeToRemove } from "./lib/sample-listings.mjs";

test("a real product or post that only looks like a sample is never treated as one", () => {
  const generated = sampleProducts()[0];
  // Same slug and flag as a generated sample: a sample.
  assert.equal(isSampleProduct({ slug: generated.slug, is_test: true }), true);
  // A real product that merely starts with the prefix is not.
  assert.equal(isSampleProduct({ slug: "sample-real-thing", is_test: true }), false);
  // A post with the marker in its title but not one of the generated titles is not.
  assert.equal(
    isSamplePost({ title: "[ตัวอย่าง] บทความจริงที่แอดมินเขียนเอง", body_1: "x" }),
    false,
  );
  const post = samplePosts(["situation"])[0];
  assert.equal(isSamplePost({ title: post.title, body_1: post.body_1 }), true);
  // Right title but a body somebody edited: left alone.
  assert.equal(isSamplePost({ title: post.title, body_1: "edited by hand" }), false);
});

test("removal fails closed: an unreadable orders query removes nothing, orders keep their products", () => {
  assert.throws(() => safeToRemove(["sample-01"], null, { message: "network down" }), /order/i);
  assert.deepEqual(
    safeToRemove(["sample-01", "sample-02", "sample-03"], [{ product_slug: "sample-02" }], null),
    ["sample-01", "sample-03"],
  );
  assert.deepEqual(safeToRemove(["sample-01"], [], null), ["sample-01"]);
  assert.deepEqual(safeToRemove(["sample-01"], null, null), ["sample-01"]);
});

test("adding samples never overwrites an existing product, and refuses a real one in the way", () => {
  const generated = sampleProducts(3);
  assert.deepEqual(productsToInsert([], generated), generated);
  const mine = [{ slug: generated[0].slug, is_test: true }];
  assert.deepEqual(productsToInsert(mine, generated), generated.slice(1));
  const real = [{ slug: generated[1].slug, is_test: false }];
  assert.throws(() => productsToInsert(real, generated), /real product/);
});
