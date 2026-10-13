// One-off: copy the 8 sample products and their pictures from the old project.
//   node scripts/migrate-shop-products.mjs            (dry run: prints what it would do)
//   node scripts/migrate-shop-products.mjs --apply    (uploads pictures, upserts rows)
// Needs .env.local: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (only for --apply),
// OLD_SUPABASE_URL, OLD_SUPABASE_PUBLISHABLE_KEY. Nothing secret is printed.
import { createClient } from "@supabase/supabase-js";
import { existsSync } from "node:fs";
import { mapProduct, oldImageUrl, shouldMigrateProduct } from "./lib/migrate-shop.mjs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const apply = process.argv.includes("--apply");

const need = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} in .env.local`);
  return value;
};

const oldBase = need("OLD_SUPABASE_URL");
const oldKey = need("OLD_SUPABASE_PUBLISHABLE_KEY");
// A dry run writes nothing, so it can run before the service role key is in place.
const targetKey = apply
  ? need("SUPABASE_SERVICE_ROLE_KEY")
  : need("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
const target = createClient(need("NEXT_PUBLIC_SUPABASE_URL"), targetKey, {
  auth: { persistSession: false },
});

const res = await fetch(`${oldBase}/rest/v1/shop_products?select=*&order=sort_order,slug`, {
  headers: { apikey: oldKey, Authorization: `Bearer ${oldKey}` },
});
if (!res.ok) throw new Error(`Cannot read the old products: ${res.status}`);
const rows = (await res.json()).filter(shouldMigrateProduct);
console.log(`${rows.length} products to migrate`);

const mapped = [];
for (const row of rows) {
  const product = mapProduct(row);
  if (product.image_path && apply) {
    const image = await fetch(oldImageUrl(oldBase, product.image_path));
    if (!image.ok) throw new Error(`Cannot download ${product.image_path}: ${image.status}`);
    const type = image.headers.get("content-type") ?? "image/jpeg";
    const { error } = await target.storage
      .from("shop-product-images")
      .upload(product.image_path, await image.arrayBuffer(), { contentType: type, upsert: true });
    if (error) throw new Error(`Cannot upload ${product.image_path}: ${error.message}`);
  }
  mapped.push(product);
  console.log(
    `${apply ? "copied" : "would copy"} ${product.slug} ${product.image_path ?? "(no picture)"}`,
  );
}

if (apply) {
  const { error } = await target.from("shop_products").upsert(mapped, { onConflict: "slug" });
  if (error) throw new Error(`Cannot write the products: ${error.message}`);
  console.log(`done: ${mapped.length} products`);
}
