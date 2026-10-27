import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { supabaseUrl } from "@/lib/supabase/env";

type Client = SupabaseClient<Database>;

const COVER_PREFIX = `${supabaseUrl}/storage/v1/object/public/content-images/`;

/** The path inside content-images of a cover's public address, or null for anything else. */
export function coverPath(url: string | null | undefined): string | null {
  if (!url || !url.startsWith(COVER_PREFIX)) return null;
  return decodeURIComponent(url.slice(COVER_PREFIX.length)) || null;
}

/** Paths that were in `before` and are not in `after`. */
export function droppedPaths(before: (string | null)[], after: (string | null)[]): string[] {
  const kept = new Set(after.filter(Boolean));
  return [...new Set(before.filter((p): p is string => Boolean(p) && !kept.has(p)))];
}

/**
 * Deletes product pictures nothing points at any more (no product's main picture, no extra
 * picture row), so replaced files do not pile up. Failures are only logged: the save already
 * happened, and a leftover file harms nothing.
 */
export async function removeUnusedProductImages(supabase: Client, candidates: string[]) {
  if (candidates.length === 0) return;
  const [{ data: mains }, { data: extras }] = await Promise.all([
    supabase.from("shop_products").select("image_path").in("image_path", candidates),
    supabase.from("shop_product_images").select("path").in("path", candidates),
  ]);
  const used = new Set([
    ...(mains ?? []).map((row) => row.image_path),
    ...(extras ?? []).map((row) => row.path),
  ]);
  const unused = candidates.filter((path) => !used.has(path));
  if (unused.length === 0) return;
  const { error } = await supabase.storage.from("shop-product-images").remove(unused);
  if (error) console.error("could not remove old product pictures", error.message);
}

/** Deletes a post cover that no post uses any more. */
export async function removeUnusedCover(supabase: Client, url: string | null | undefined) {
  const path = coverPath(url);
  if (!path) return;
  const { count } = await supabase
    .from("contents")
    .select("id", { count: "exact", head: true })
    .eq("cover_image_url", url!);
  if (count) return;
  const { error } = await supabase.storage.from("content-images").remove([path]);
  if (error) console.error("could not remove an old cover", error.message);
}
