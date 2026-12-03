import type { Translate } from "@/lib/i18n/lang";
import type { ProductRow } from "./types";

export type SortKey = "shelf" | "price-asc" | "price-desc";

export const sortOptions = (tr: Translate): { key: SortKey; label: string }[] => [
  { key: "shelf", label: tr("แนะนำ", "Featured") },
  { key: "price-asc", label: tr("ราคาต่ำไปสูง", "Price: low to high") },
  { key: "price-desc", label: tr("ราคาสูงไปต่ำ", "Price: high to low") },
];

/** Sorts a copy of the list. "shelf" keeps the order it arrived in (the shelf order from the database); equal prices keep that order too. */
export function sortProducts(products: ProductRow[], key: SortKey): ProductRow[] {
  if (key === "shelf") return products;
  const sign = key === "price-asc" ? 1 : -1;
  return [...products].sort((a, b) => sign * (a.price_satang - b.price_satang));
}
