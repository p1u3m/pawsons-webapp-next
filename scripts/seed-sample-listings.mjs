// Sample products and posts for trying out long lists. Every row carries a marker, so --remove deletes
// them and nothing else. They live on the real database until you remove them.
//   node scripts/seed-sample-listings.mjs              (dry run: prints what it would do)
//   node scripts/seed-sample-listings.mjs --apply      (adds 24 products and 14 posts)
//   node scripts/seed-sample-listings.mjs --remove --apply
// While samples are on, tests that count the real products and posts skip themselves.
import { createClient } from "@supabase/supabase-js";
import { existsSync } from "node:fs";
import {
  SAMPLE_POST_PREFIX,
  SAMPLE_PRODUCT_PREFIX,
  isSamplePost,
  isSampleProduct,
  productsToInsert,
  safeToRemove,
  samplePosts,
  sampleProducts,
} from "./lib/sample-listings.mjs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const apply = process.argv.includes("--apply");
const remove = process.argv.includes("--remove");
const need = (name) => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name} in .env.local`);
  return v;
};
const key = apply
  ? need("SUPABASE_SERVICE_ROLE_KEY")
  : need("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
const db = createClient(need("NEXT_PUBLIC_SUPABASE_URL"), key, { auth: { persistSession: false } });
const check = (error, what) => {
  if (error) throw new Error(`${what}: ${error.message}`);
};

if (remove) {
  const { data: products, error: pe } = await db
    .from("shop_products")
    .select("slug,is_test")
    .like("slug", `${SAMPLE_PRODUCT_PREFIX}%`);
  check(pe, "Cannot list the sample products");
  const mine = products.filter(isSampleProduct).map((p) => p.slug);
  // Orders are read with the key in use; an unreadable answer stops the removal (never "no orders").
  const { data: ordered, error: orderError } = await db
    .from("shop_order_items")
    .select("product_slug")
    .in("product_slug", mine);
  const removable = safeToRemove(mine, ordered, apply ? orderError : null);
  for (const slug of mine.filter((s) => !removable.includes(s))) {
    console.log(`keeping ${slug}: an order mentions it`);
  }
  const { data: posts, error: oe } = await db
    .from("contents")
    .select("id,title,body_1")
    .like("title", `${SAMPLE_POST_PREFIX}%`);
  check(oe, "Cannot list the sample posts");
  const postIds = posts.filter(isSamplePost).map((p) => p.id);
  console.log(
    `${apply ? "removing" : "would remove"} ${removable.length} products and ${postIds.length} posts`,
  );
  if (apply) {
    if (removable.length) {
      check(
        (await db.from("shop_products").delete().in("slug", removable)).error,
        "Cannot remove products",
      );
    }
    if (postIds.length) {
      check((await db.from("contents").delete().in("id", postIds)).error, "Cannot remove posts");
    }
    console.log("done");
  }
} else {
  const { data: categories, error } = await db
    .from("content_categories")
    .select("slug")
    .order("sort_order");
  check(error, "Cannot read the categories");
  const products = sampleProducts();
  const posts = samplePosts(categories.map((c) => c.slug));
  console.log(
    `${apply ? "adding" : "would add"} ${products.length} products and ${posts.length} posts (all marked as samples)`,
  );
  if (apply) {
    const { data: onShelf, error: shelfError } = await db
      .from("shop_products")
      .select("slug,is_test")
      .in(
        "slug",
        products.map((p) => p.slug),
      );
    check(shelfError, "Cannot read the shelf");
    const fresh = productsToInsert(onShelf, products);
    if (fresh.length)
      check((await db.from("shop_products").insert(fresh)).error, "Cannot write products");
    const { data: have } = await db
      .from("contents")
      .select("title")
      .like("title", `${SAMPLE_POST_PREFIX}%`);
    const titles = new Set((have ?? []).map((r) => r.title));
    const freshPosts = posts.filter((p) => !titles.has(p.title));
    if (freshPosts.length) {
      check((await db.from("contents").insert(freshPosts)).error, "Cannot write posts");
    }
    console.log(
      "done. Remember: tests that count products or posts skip themselves until you run --remove --apply",
    );
  }
}
