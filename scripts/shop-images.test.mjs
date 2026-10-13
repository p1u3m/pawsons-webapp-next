import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_BYTES, checkExtraImage, contentTypeFor, extraImagePath } from "./lib/shop-images.mjs";

test("only jpeg, png, webp and gif files are accepted, by extension", () => {
  assert.equal(contentTypeFor("a.JPG"), "image/jpeg");
  assert.equal(contentTypeFor("a.jpeg"), "image/jpeg");
  assert.equal(contentTypeFor("a.png"), "image/png");
  assert.equal(contentTypeFor("a.webp"), "image/webp");
  assert.equal(contentTypeFor("a.gif"), "image/gif");
  assert.equal(contentTypeFor("a.svg"), null);
  assert.equal(contentTypeFor("a"), null);
  assert.equal(contentTypeFor("noext."), null);
});

test("the path is slug/extra-<position>-<time>.<ext>, extension lowercased", () => {
  assert.equal(
    extraImagePath("infp-sticker", 2, "Photo One.PNG", 1700000000000),
    "infp-sticker/extra-2-1700000000000.png",
  );
});

test("checkExtraImage rejects a bad slug, a bad position, a wrong type and a big file", () => {
  const ok = { slug: "infp-sticker", position: 1, filename: "a.jpg", bytes: 1000 };
  assert.equal(checkExtraImage(ok), null);
  assert.match(checkExtraImage({ ...ok, slug: "Bad Slug" }), /slug/);
  for (const position of [0, 6, 1.5, Number.NaN]) {
    assert.match(checkExtraImage({ ...ok, position }), /position/);
  }
  assert.match(checkExtraImage({ ...ok, filename: "a.svg" }), /type/);
  assert.match(checkExtraImage({ ...ok, bytes: MAX_BYTES + 1 }), /5 MiB/);
  assert.match(checkExtraImage({ ...ok, bytes: 0 }), /empty/);
  assert.equal(checkExtraImage({ ...ok, bytes: MAX_BYTES }), null);
});
