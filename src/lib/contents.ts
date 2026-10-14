import { createPublicClient } from "@/lib/supabase/public";
import type { CategoryRow, ContentRow } from "@/lib/posts";

// Reads never throw: a missing configuration or a database error shows the
// calm empty state on the page instead of an error page.

export async function getCategories(): Promise<CategoryRow[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("content_categories").select("*").order("sort_order");
  return error || !data ? [] : data;
}

/** Every post, newest first. */
export async function getContents(): Promise<ContentRow[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("contents")
    .select("*")
    .order("id", { ascending: false });
  return error || !data ? [] : data;
}

export async function getContent(id: number): Promise<ContentRow | null> {
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data, error } = await supabase.from("contents").select("*").eq("id", id).maybeSingle();
  return error || !data ? null : data;
}

/** The newest `count` posts about one character. */
export async function getContentsOfCharacter(type: string, count = 4): Promise<ContentRow[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("contents")
    .select("*")
    .eq("character_type", type.toUpperCase())
    .order("id", { ascending: false })
    .limit(count);
  return error || !data ? [] : data;
}
