import { supabaseUrl } from "../supabase/env";

/** Public address of a product picture in the shop-product-images bucket, or null without one. */
export function productImageUrl(path: string | null): string | null {
  if (!path || !supabaseUrl) return null;
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${supabaseUrl}/storage/v1/object/public/shop-product-images/${encoded}`;
}
