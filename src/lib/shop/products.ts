import { pick, type Lang } from "@/lib/i18n/lang";
import { createPublicClient } from "@/lib/supabase/public";
import { isSlug } from "./cart";
import type { ProductRow } from "./types";

// Reads never throw: a missing configuration or a database error shows the
// calm empty state on the page instead of an error page.

/** A product with its title and description in the site's language (Thai when English is empty). */
export function localizeProduct(p: ProductRow, lang: Lang): ProductRow {
  if (lang === "th") return p;
  return {
    ...p,
    title: pick(lang, p.title, p.title_en),
    description: pick(lang, p.description, p.description_en),
  };
}

/** Every product on sale, in shelf order. */
export async function getProducts(lang: Lang = "th"): Promise<ProductRow[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("shop_products")
    .select("*")
    .eq("active", true)
    .order("sort_order")
    .order("slug");
  return error || !data ? [] : data.map((p) => localizeProduct(p, lang));
}

export async function getProduct(slug: string, lang: Lang = "th"): Promise<ProductRow | null> {
  if (!isSlug(slug)) return null;
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("shop_products")
    .select("*")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  return error || !data ? null : localizeProduct(data, lang);
}

/** The paths of a product's extra pictures in display order. Never throws: no pictures on any error. */
export async function getProductImagePaths(slug: string): Promise<string[]> {
  if (!isSlug(slug)) return [];
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("shop_product_images")
    .select("path")
    .eq("product_slug", slug)
    .order("sort_order");
  return error || !data ? [] : data.map((row) => row.path);
}

/** Up to `count` products of one character: what is in stock first, then shelf order. */
export async function getProductsOfCharacter(
  type: string,
  count = 4,
  lang: Lang = "th",
): Promise<ProductRow[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("shop_products")
    .select("*")
    .eq("active", true)
    .eq("character_type", type.toUpperCase())
    .order("sort_order")
    .order("slug");
  if (error || !data) return [];
  const inStock = data.filter((p) => p.stock_qty > 0);
  const soldOut = data.filter((p) => p.stock_qty <= 0);
  return [...inStock, ...soldOut].slice(0, count).map((p) => localizeProduct(p, lang));
}
