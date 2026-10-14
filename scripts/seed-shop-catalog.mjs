// Replace the shop's products with the catalogue in scripts/lib/shop-catalog.mjs.
//   node scripts/seed-shop-catalog.mjs "<pictures folder>"            (dry run: prints what it would do)
//   node scripts/seed-shop-catalog.mjs "<pictures folder>" --apply    (removes every other product, uploads, upserts)
// Orders keep their own copy of the product, so they stay as they are.
import { createClient } from "@supabase/supabase-js";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { catalog } from "./lib/shop-catalog.mjs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const folder = process.argv[2];
const apply = process.argv.includes("--apply");
if (!folder || folder.startsWith("--")) {
  console.error('usage: seed-shop-catalog.mjs "<pictures folder>" [--apply]');
  process.exit(1);
}
const need = (name) => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name} in .env.local`);
  return v;
};
const key = apply
  ? need("SUPABASE_SERVICE_ROLE_KEY")
  : need("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
const db = createClient(need("NEXT_PUBLIC_SUPABASE_URL"), key, { auth: { persistSession: false } });
const BUCKET = "shop-product-images";
const check = (error, what) => {
  if (error) throw new Error(`${what}: ${error.message}`);
};

const items = catalog();
for (const { file } of items) {
  if (!existsSync(join(folder, file))) throw new Error(`Missing picture ${file}`);
}
const slugs = new Set(items.map((i) => i.product.slug));
if (slugs.size !== items.length) throw new Error("Two products share a slug");

const { data: old, error } = await db.from("shop_products").select("slug,image_path");
check(error, "Cannot list the products");
const stale = old.filter((p) => !slugs.has(p.slug));
console.log(`${apply ? "removing" : "would remove"} ${stale.length} old products`);
console.log(`${apply ? "adding" : "would add"} ${items.length} products`);

if (apply) {
  if (stale.length) {
    const paths = stale.map((p) => p.image_path).filter(Boolean);
    if (paths.length)
      check((await db.storage.from(BUCKET).remove(paths)).error, "Cannot remove pictures");
    check(
      (
        await db
          .from("shop_products")
          .delete()
          .in(
            "slug",
            stale.map((p) => p.slug),
          )
      ).error,
      "Cannot remove products",
    );
  }
  const replaced = old.filter((p) => slugs.has(p.slug) && p.image_path).map((p) => p.image_path);
  const rows = [];
  for (const { file, product } of items) {
    const image_path = `${product.slug}/${Date.now()}.jpg`;
    const bytes = readFileSync(join(folder, file));
    check(
      (
        await db.storage
          .from(BUCKET)
          .upload(image_path, bytes, { contentType: "image/jpeg", upsert: true })
      ).error,
      `Cannot upload ${file}`,
    );
    rows.push({ ...product, image_path });
    console.log(`uploaded ${product.slug}`);
  }
  check(
    (await db.from("shop_products").upsert(rows, { onConflict: "slug" })).error,
    "Cannot write products",
  );
  if (replaced.length) await db.storage.from(BUCKET).remove(replaced);
  console.log("done");
}
