import { supabaseUrl } from "../supabase/env";

/**
 * Public address of a product picture in the shop-product-images bucket, or null without one.
 * `base` is the Supabase address; it defaults to the site's own setting.
 */
export function productImageUrl(
  path: string | null,
  base: string | undefined = supabaseUrl,
): string | null {
  if (!path || !base) return null;
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${base}/storage/v1/object/public/shop-product-images/${encoded}`;
}
