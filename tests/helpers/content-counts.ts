import { loadSupabaseEnv } from "./env";

/** Cards on the first page of /contents before "ดูเพิ่ม". */
export const PAGE = 12;

/** How many posts there are, read from the public table, so the specs follow the data. */
export async function countPosts(
  filter: { category?: string; language?: string; character?: string } = {},
) {
  const { url, key } = loadSupabaseEnv();
  const params = new URLSearchParams({ select: "id" });
  if (filter.category) params.set("category", `eq.${filter.category}`);
  if (filter.character) params.set("character_type", `eq.${filter.character}`);
  if (filter.language) params.set("language", `eq.${filter.language}`);
  const res = await fetch(`${url}/rest/v1/contents?${params}`, {
    headers: { apikey: key!, Prefer: "count=exact", Range: "0-0" },
  });
  const total = /\/(\d+)$/.exec(res.headers.get("content-range") ?? "")?.[1];
  if (!total) throw new Error(`Cannot count the posts: ${res.status}`);
  return Number(total);
}

export const shown = (n: number) => Math.min(n, PAGE);
