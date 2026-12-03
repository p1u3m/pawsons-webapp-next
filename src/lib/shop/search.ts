import { kindLabel } from "./kinds";
import type { ProductRow } from "./types";

/** Lower-cased, trimmed, with runs of spaces folded: what both the query and the product text are compared as. */
function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Does a product match what the visitor typed? Every word must appear somewhere in the title,
 * description (Thai or English), character type or the name of the kind in either language. An empty query matches everything.
 */
export function matchesQuery(product: ProductRow, query: string): boolean {
  const words = normalize(query).split(" ").filter(Boolean);
  if (words.length === 0) return true;
  const text = normalize(
    [
      product.title,
      product.description,
      product.title_en ?? "",
      product.description_en ?? "",
      product.character_type ?? "",
      kindLabel(product.kind),
      kindLabel(product.kind, "en"),
    ].join(" "),
  );
  return words.every((word) => text.includes(word));
}
