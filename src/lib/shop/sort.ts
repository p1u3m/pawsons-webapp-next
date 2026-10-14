import type { ProductRow } from "./types";

export type SortKey = "shelf" | "price-asc" | "price-desc";

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "shelf", label: "แนะนำ" },
  { key: "price-asc", label: "ราคาต่ำไปสูง" },
  { key: "price-desc", label: "ราคาสูงไปต่ำ" },
];

/** Sorts a copy of the list. "shelf" keeps the order it arrived in (the shelf order from the database); equal prices keep that order too. */
export function sortProducts(products: ProductRow[], key: SortKey): ProductRow[] {
  if (key === "shelf") return products;
  const sign = key === "price-asc" ? 1 : -1;
  return [...products].sort((a, b) => sign * (a.price_satang - b.price_satang));
}
