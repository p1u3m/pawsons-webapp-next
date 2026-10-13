import assert from "node:assert/strict";
import { test } from "node:test";
import { coverPath, mapRow, shouldMigrate } from "./lib/migrate-contents.mjs";

const situation = {
  id: 17,
  category: "situation",
  character_type: "INTJ",
  situation_no: 1,
  situation_title: "เมื่อ INTJ เจอคนโกหกต่อหน้า",
  body_1: "บรรทัดแรก",
  body_2: "บรรทัดสอง",
  quote_author: null,
  cover_image_url:
    "https://old.supabase.co/storage/v1/object/public/content-images/posts/situation-01-intj.jpg",
  featured_rank: null,
};

test("only real situations and quotes are migrated, never the test posts", () => {
  assert.equal(shouldMigrate(situation), true);
  assert.equal(shouldMigrate({ ...situation, category: "quote" }), true);
  assert.equal(shouldMigrate({ ...situation, category: "testing" }), false);
  assert.equal(
    shouldMigrate({ ...situation, situation_title: "[ทดสอบ] เมื่อ INTP ได้คำถาม" }),
    false,
  );
  assert.equal(
    shouldMigrate({ ...situation, category: "quote", quote_author: "Robert Frost (ทดสอบ)" }),
    false,
  );
});

test("coverPath keeps the file path inside the bucket", () => {
  assert.equal(coverPath(situation.cover_image_url), "posts/situation-01-intj.jpg");
  assert.equal(coverPath(null), null);
  assert.equal(coverPath("https://example.com/other.jpg"), null);
});

test("mapRow renames the title, drops the magazine slot and turns empty text into null", () => {
  const quote = {
    ...situation,
    id: 19,
    category: "quote",
    situation_no: null,
    situation_title: "A quote",
    body_1: "",
    body_2: "",
    quote_author: "Someone",
    featured_rank: 2,
  };
  assert.deepEqual(mapRow(quote, "https://new.supabase.co/x.jpg"), {
    id: 19,
    category: "quote",
    character_type: "INTJ",
    situation_no: null,
    title: "A quote",
    body_1: null,
    body_2: null,
    quote_author: "Someone",
    cover_image_url: "https://new.supabase.co/x.jpg",
  });
});

test("a post without a cover stays without one", () => {
  assert.equal(mapRow({ ...situation, cover_image_url: null }, null).cover_image_url, null);
});
