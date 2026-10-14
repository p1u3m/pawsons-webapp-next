import { kindLabel } from "./kinds";
import type { ProductRow } from "./types";

/** Lower-cased, trimmed, with runs of spaces folded: what both the query and the product text are compared as. */
function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Does a product match what the visitor typed? Every word must appear somewhere in the title,
 * description, character type or the Thai name of the kind. An empty query matches everything.
 */
export function matchesQuery(product: ProductRow, query: string): boolean {
  const words = normalize(query).split(" ").filter(Boolean);
  if (words.length === 0) return true;
  const text = normalize(
    [
      product.title,
      product.description,
      product.character_type ?? "",
      kindLabel(product.kind),
    ].join(" "),
  );
  return words.every((word) => text.includes(word));
}
