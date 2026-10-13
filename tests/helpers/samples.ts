import { createClient } from "@supabase/supabase-js";
import { test } from "@playwright/test";
import { loadSupabaseEnv } from "./env";

/** True while sample products or posts are on the database (see scripts/seed-sample-listings.mjs). */
export async function samplesPresent(): Promise<boolean> {
  const { url, key } = loadSupabaseEnv();
  if (!url || !key) return false;
  const db = createClient(url, key, { auth: { persistSession: false } });
  const [products, posts] = await Promise.all([
    db
      .from("shop_products")
      .select("slug", { count: "exact", head: true })
      .like("slug", "sample-%"),
    db.from("contents").select("id", { count: "exact", head: true }).like("title", "[ตัวอย่าง]%"),
  ]);
  return (products.count ?? 0) > 0 || (posts.count ?? 0) > 0;
}

/** Call first in a test that counts the real products or posts: it skips only that test while samples are on. */
export async function skipWhenSamplesPresent() {
  test.skip(
    await samplesPresent(),
    "sample listings are on: run node scripts/seed-sample-listings.mjs --remove --apply",
  );
}
