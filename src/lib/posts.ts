import type { Database } from "@/lib/supabase/database.types";

export type ContentRow = Database["public"]["Tables"]["contents"]["Row"];
export type CategoryRow = Database["public"]["Tables"]["content_categories"]["Row"];
export type PostLayout = "situation" | "quote";

const MAX_ID = 2147483647; // Postgres integer

/** A post id from a URL, or null for anything that is not a whole number from 1 up. */
export function parseContentId(raw: string): number | null {
  if (!/^[1-9]\d{0,9}$/.test(raw)) return null;
  const id = Number(raw);
  return id <= MAX_ID ? id : null;
}

/** How a post is written and shown, from its category. Unknown categories read as situations. */
export function layoutOf(slug: string, categories: readonly CategoryRow[]): PostLayout {
  return categories.find((c) => c.slug === slug)?.layout === "quote" ? "quote" : "situation";
}
