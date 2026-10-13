// Add an extra picture to a product (position 1 to 5; the main picture stays shop_products.image_path).
//   node scripts/add-shop-product-image.mjs <slug> <file> [--position N]               (dry run)
//   node scripts/add-shop-product-image.mjs <slug> <file> [--position N] --apply
//   node scripts/add-shop-product-image.mjs <slug> <file> --position N --replace --apply
//   node scripts/add-shop-product-image.mjs <slug> --remove N --apply
// Needs .env.local: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (only for --apply),
// NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Nothing secret is printed.
import { createClient } from "@supabase/supabase-js";
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename } from "node:path";
import { checkExtraImage, contentTypeFor, extraImagePath } from "./lib/shop-images.mjs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const apply = flag("--apply");
const need = (name) => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name} in .env.local`);
  return v;
};
const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const slug = args[0];
if (!slug || slug.startsWith("--")) {
  fail("usage: add-shop-product-image.mjs <slug> <file> [--position N] [--replace] [--apply]");
}

const key = apply
  ? need("SUPABASE_SERVICE_ROLE_KEY")
  : need("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
const db = createClient(need("NEXT_PUBLIC_SUPABASE_URL"), key, { auth: { persistSession: false } });
const BUCKET = "shop-product-images";

const { data: product } = await db
  .from("shop_products")
  .select("slug,title")
  .eq("slug", slug)
  .maybeSingle();
if (!product) fail(`No product with the slug "${slug}"`);
const { data: existing, error: listError } = await db
  .from("shop_product_images")
  .select("id,path,sort_order")
  .eq("product_slug", slug)
  .order("sort_order");
if (listError) fail(`Cannot read the pictures: ${listError.message}`);

if (flag("--remove")) {
  const position = Number(value("--remove"));
  const row = existing.find((r) => r.sort_order === position);
  if (!row) fail(`"${slug}" has no picture at position ${position}`);
  console.log(`${apply ? "removing" : "would remove"} ${row.path} (position ${position})`);
  if (apply) {
    const { error } = await db.from("shop_product_images").delete().eq("id", row.id);
    if (error) fail(`Cannot remove the row: ${error.message}`);
    await db.storage.from(BUCKET).remove([row.path]);
    console.log("done");
  }
  process.exit(0);
}

const file = args[1];
if (!file || file.startsWith("--")) fail("Give the picture file after the slug");
const bytes = statSync(file).size;
const taken = new Set(existing.map((r) => r.sort_order));
const position = value("--position")
  ? Number(value("--position"))
  : [1, 2, 3, 4, 5].find((n) => !taken.has(n));
const problem = checkExtraImage({ slug, position, filename: file, bytes });
if (problem) fail(problem);
if (taken.has(position) && !flag("--replace")) {
  fail(`Position ${position} of "${slug}" is already used; pass --replace to swap it`);
}

const path = extraImagePath(slug, position, basename(file));
console.log(
  `${apply ? "uploading" : "would upload"} ${file} (${bytes} bytes) to ${path} as position ${position} of "${product.title}"`,
);
if (!apply) process.exit(0);

const { error: upError } = await db.storage
  .from(BUCKET)
  .upload(path, readFileSync(file), { contentType: contentTypeFor(file) });
if (upError) fail(`Cannot upload: ${upError.message}`);
const old = existing.find((r) => r.sort_order === position);
if (old) await db.from("shop_product_images").delete().eq("id", old.id);
const { error: rowError } = await db
  .from("shop_product_images")
  .insert({ product_slug: slug, path, sort_order: position });
if (rowError) {
  await db.storage.from(BUCKET).remove([path]);
  fail(`Cannot save the row (the upload was undone): ${rowError.message}`);
}
if (old) await db.storage.from(BUCKET).remove([old.path]);
console.log("done");
