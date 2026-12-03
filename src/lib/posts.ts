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

/** The categories' English names, by slug: the database names them in Thai. */
const CATEGORY_EN: Record<string, string> = { situation: "Stories", quote: "Quotes" };

/** A category's name in English, or its Thai name for a category this list does not know. */
export function categoryEn(slug: string, label: string): string {
  return CATEGORY_EN[slug] ?? label;
}

/** The languages a post can be written in, each named in itself. */
export const LANGUAGES = [
  { code: "th", label: "ไทย" },
  { code: "en", label: "English" },
] as const;

export type Language = (typeof LANGUAGES)[number];

/** The language for a code from the database, or null for one the site does not know. */
export function languageOf(code: string): Language | null {
  return LANGUAGES.find((l) => l.code === code) ?? null;
}
