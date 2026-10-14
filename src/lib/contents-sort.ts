import type { ContentRow } from "@/lib/posts";

export type PostSortKey = "newest" | "oldest";

export const POST_SORT_OPTIONS: { key: PostSortKey; label: string }[] = [
  { key: "newest", label: "ล่าสุด" },
  { key: "oldest", label: "เก่าสุด" },
];

/** Sorts a copy of the list. Posts are numbered in the order they were added, so the id is the age. */
export function sortPosts(posts: ContentRow[], key: PostSortKey): ContentRow[] {
  const sign = key === "newest" ? -1 : 1;
  return [...posts].sort((a, b) => sign * (a.id - b.id));
}
