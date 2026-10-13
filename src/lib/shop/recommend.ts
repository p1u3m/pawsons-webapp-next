import type { ProductRow } from "./types";

/**
 * Other products to look at next: same character first, then same kind, then the rest in shelf
 * order (the order `all` already has). Sold-out and hidden products and the product itself are left
 * out. The order is fixed, so the page stays static and tests stay stable.
 */
export function pickRecommended(current: ProductRow, all: ProductRow[], count = 4): ProductRow[] {
  const rank = (p: ProductRow) =>
    current.character_type && p.character_type === current.character_type
      ? 0
      : p.kind === current.kind
        ? 1
        : 2;
  return all
    .filter((p) => p.slug !== current.slug && p.active && p.stock_qty > 0)
    .map((p, index) => ({ p, index, rank: rank(p) }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .slice(0, count)
    .map((entry) => entry.p);
}
