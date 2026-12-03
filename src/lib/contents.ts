import { createPublicClient } from "@/lib/supabase/public";
import type { Lang } from "@/lib/i18n/lang";
import { categoryEn, type CategoryRow, type ContentRow } from "@/lib/posts";

// Reads never throw: a missing configuration or a database error shows the
// calm empty state on the page instead of an error page.

export async function getCategories(lang: Lang = "th"): Promise<CategoryRow[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("content_categories").select("*").order("sort_order");
  if (error || !data) return [];
  // The database names the categories in Thai.
  return lang === "en" ? data.map((c) => ({ ...c, label: categoryEn(c.slug, c.label) })) : data;
}

/** Every post, newest first. `language` keeps only posts written in that language. */
export async function getContents({ language }: { language?: string } = {}): Promise<ContentRow[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  let query = supabase.from("contents").select("*");
  if (language) query = query.eq("language", language);
  const { data, error } = await query.order("id", { ascending: false });
  return error || !data ? [] : data;
}

export async function getContent(id: number): Promise<ContentRow | null> {
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data, error } = await supabase.from("contents").select("*").eq("id", id).maybeSingle();
  return error || !data ? null : data;
}

/**
 * The newest `count` posts about one character. `exceptId` leaves one post out; `language` keeps
 * only posts written in that language.
 */
export async function getContentsOfCharacter(
  type: string,
  count = 4,
  { exceptId, language }: { exceptId?: number; language?: string } = {},
): Promise<ContentRow[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  let query = supabase.from("contents").select("*").eq("character_type", type.toUpperCase());
  if (exceptId !== undefined) query = query.neq("id", exceptId);
  if (language !== undefined) query = query.eq("language", language);
  const { data, error } = await query.order("id", { ascending: false }).limit(count);
  return error || !data ? [] : data;
}

/**
 * The same situation (same `situation_no`) told by other characters, in the same language as
 * `post`. Situation posts of one story share a number; see the admin form's "เลขสถานการณ์".
 */
export async function getContentsOfSituationByOthers(
  post: Pick<ContentRow, "situation_no" | "character_type" | "language">,
  count = 4,
): Promise<ContentRow[]> {
  const supabase = createPublicClient();
  if (!supabase || post.situation_no === null) return [];
  const { data, error } = await supabase
    .from("contents")
    .select("*")
    .eq("situation_no", post.situation_no)
    .eq("language", post.language)
    .neq("character_type", post.character_type)
    .order("id", { ascending: false })
    .limit(count);
  return error || !data ? [] : data;
}

/**
 * The newest `count` posts in the same category and language as `post`, about other characters.
 */
export async function getContentsOfCategoryByOthers(
  post: Pick<ContentRow, "category" | "character_type" | "language">,
  count = 4,
): Promise<ContentRow[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("contents")
    .select("*")
    .eq("category", post.category)
    .eq("language", post.language)
    .neq("character_type", post.character_type)
    .order("id", { ascending: false })
    .limit(count);
  return error || !data ? [] : data;
}
