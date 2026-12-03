import { loadSupabaseEnv } from "./env";

/** Posts on the first page of /contents before "ดูเพิ่ม": one large, four rows and eight boxes. */
export const PAGE = 13;

/**
 * How many posts there are, read from the public table, so the specs follow the data. /contents
 * shows only the site's language, so the count is of Thai posts unless `language` says otherwise.
 */
export async function countPosts(
  filter: { category?: string; language?: string; character?: string } = {},
) {
  filter = { language: "th", ...filter };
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

/** The ids of one character's posts in a language, to check which cards a filter shows. */
export async function postIds(character: string, language = "th") {
  const { url, key } = loadSupabaseEnv();
  const params = new URLSearchParams({
    select: "id",
    character_type: `eq.${character}`,
    language: `eq.${language}`,
  });
  const res = await fetch(`${url}/rest/v1/contents?${params}`, { headers: { apikey: key! } });
  if (!res.ok) throw new Error(`Cannot read the posts: ${res.status}`);
  const rows = (await res.json()) as { id: number }[];
  return new Set(rows.map((r) => r.id));
}
