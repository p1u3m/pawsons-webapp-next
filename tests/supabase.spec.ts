import { test, expect } from "@playwright/test";
import { loadSupabaseEnv } from "./helpers/env";

const { url, key } = loadSupabaseEnv();
test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

const headers = () => ({ apikey: key!, Authorization: `Bearer ${key}` });

test("anonymous visitors cannot read profiles", async ({ request }) => {
  const res = await request.get(`${url}/rest/v1/profiles?select=id`, { headers: headers() });
  expect([401, 403]).toContain(res.status());
});

test("anonymous visitors can read categories and contents", async ({ request }) => {
  const cats = await request.get(`${url}/rest/v1/content_categories?select=slug`, {
    headers: headers(),
  });
  expect(cats.status()).toBe(200);
  const slugs = (await cats.json()).map((c: { slug: string }) => c.slug);
  expect(slugs).toEqual(expect.arrayContaining(["situation", "quote"]));
  const posts = await request.get(`${url}/rest/v1/contents?select=id`, { headers: headers() });
  expect(posts.status()).toBe(200);
});

test("anonymous visitors cannot write contents or categories", async ({ request }) => {
  const post = await request.post(`${url}/rest/v1/contents`, {
    headers: { ...headers(), "Content-Type": "application/json" },
    data: { category: "situation", character_type: "INTJ", title: "x" },
  });
  expect([401, 403]).toContain(post.status());
  const cat = await request.delete(`${url}/rest/v1/content_categories?slug=eq.quote`, {
    headers: headers(),
  });
  expect([401, 403]).toContain(cat.status());
});

test("the cover image bucket is public for reading", async ({ request }) => {
  // A file that does not exist answers 400/404 from the storage API, never 401/403.
  const res = await request.get(
    `${url}/storage/v1/object/public/content-images/posts/does-not-exist.jpg`,
  );
  expect([400, 404]).toContain(res.status());
});
