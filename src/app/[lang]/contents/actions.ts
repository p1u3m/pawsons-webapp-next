"use server";

import { revalidatePage } from "@/lib/i18n/revalidate";
import { createClient } from "@/lib/supabase/server";

export type ReactionResult =
  | { ok: true; on: boolean; likeCount: number }
  | { ok: false; reason: "not_signed_in" | "not_found" | "error" };

type Table = "content_likes" | "content_bookmarks";

/**
 * Turns a like or a bookmark on or off for the signed-in member. The database keeps one row per
 * member and post and counts the likes itself; the answer carries the post's fresh like count.
 */
async function setReaction(table: Table, contentId: number, on: boolean): Promise<ReactionResult> {
  if (!Number.isInteger(contentId) || contentId < 1) return { ok: false, reason: "not_found" };
  const supabase = await createClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  if (!supabase || !user) return { ok: false, reason: "not_signed_in" };

  const { error } = on
    ? await supabase
        .from(table)
        .upsert(
          { user_id: user.id, content_id: contentId },
          { onConflict: "user_id,content_id", ignoreDuplicates: true },
        )
    : await supabase.from(table).delete().eq("user_id", user.id).eq("content_id", contentId);
  // 23503: the post is gone.
  if (error) return { ok: false, reason: error.code === "23503" ? "not_found" : "error" };

  const { data: post } = await supabase
    .from("contents")
    .select("like_count")
    .eq("id", contentId)
    .maybeSingle();
  if (!post) return { ok: false, reason: "not_found" };

  if (table === "content_likes") revalidatePage(`/contents/${contentId}`);
  else revalidatePage("/account/saved");
  return { ok: true, on, likeCount: post.like_count };
}

export async function setLike(contentId: number, on: boolean) {
  return setReaction("content_likes", contentId, on);
}

export async function setBookmark(contentId: number, on: boolean) {
  return setReaction("content_bookmarks", contentId, on);
}
