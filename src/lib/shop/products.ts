import { createPublicClient } from "@/lib/supabase/public";
import { isSlug } from "./cart";
import type { ProductRow } from "./types";

// Reads never throw: a missing configuration or a database error shows the
// calm empty state on the page instead of an error page.

/** Every product on sale, in shelf order. */
export async function getProducts(): Promise<ProductRow[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("shop_products")
    .select("*")
    .eq("active", true)
    .order("sort_order")
    .order("slug");
  return error || !data ? [] : data;
}

export async function getProduct(slug: string): Promise<ProductRow | null> {
  if (!isSlug(slug)) return null;
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("shop_products")
    .select("*")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  return error || !data ? null : data;
}
