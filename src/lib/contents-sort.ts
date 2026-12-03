import type { Translate } from "@/lib/i18n/lang";
import type { ContentRow } from "@/lib/posts";

export type PostSortKey = "newest" | "oldest";

export const postSortOptions = (tr: Translate): { key: PostSortKey; label: string }[] => [
  { key: "newest", label: tr("ล่าสุด", "Newest") },
  { key: "oldest", label: tr("เก่าสุด", "Oldest") },
];

/** Sorts a copy of the list. Posts are numbered in the order they were added, so the id is the age. */
export function sortPosts(posts: ContentRow[], key: PostSortKey): ContentRow[] {
  const sign = key === "newest" ? -1 : 1;
  return [...posts].sort((a, b) => sign * (a.id - b.id));
}
