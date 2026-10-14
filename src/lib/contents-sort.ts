import { characters } from "@/lib/data";
import type { ContentRow } from "@/lib/posts";

export type PostSortKey = "newest" | "oldest" | "character";

export const POST_SORT_OPTIONS: { key: PostSortKey; label: string }[] = [
  { key: "newest", label: "ล่าสุด" },
  { key: "oldest", label: "เก่าสุด" },
  { key: "character", label: "ประเภท INTJ ไป ESFP" },
];

const typeOrder = new Map(characters.map((c, i) => [c.type, i]));

/** Sorts a copy of the list. Posts are numbered in the order they were added, so the id is the age. "character" follows the order of the 16 characters, then newest first inside one character. */
export function sortPosts(posts: ContentRow[], key: PostSortKey): ContentRow[] {
  const copy = [...posts];
  if (key === "newest") return copy.sort((a, b) => b.id - a.id);
  if (key === "oldest") return copy.sort((a, b) => a.id - b.id);
  const rank = (p: ContentRow) => typeOrder.get(p.character_type as never) ?? typeOrder.size;
  return copy.sort((a, b) => rank(a) - rank(b) || b.id - a.id);
}
