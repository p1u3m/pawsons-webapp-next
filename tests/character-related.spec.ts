import { test, expect } from "@playwright/test";
import { adminClient } from "./helpers/admin";
import { loadSupabaseEnv } from "./helpers/env";

const { url, key } = loadSupabaseEnv();
test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

const types = [
  "INTJ", "INTP", "ENTJ", "ENTP", "INFJ", "INFP", "ENFJ", "ENFP",
  "ISTJ", "ISFJ", "ESTJ", "ESFJ", "ISTP", "ISFP", "ESTP", "ESFP",
]; // prettier-ignore

test("a profile shows up to four posts and four products of its own character, or no section", async ({
  page,
}) => {
  const db = adminClient();
  if (!db) return;
  for (const type of types) {
    const [posts, products] = await Promise.all([
      db.from("contents").select("id", { count: "exact", head: true }).eq("character_type", type),
      db
        .from("shop_products")
        .select("slug", { count: "exact", head: true })
        .eq("character_type", type)
        .eq("active", true),
    ]);
    const wantPosts = Math.min(posts.count ?? 0, 4);
    const wantProducts = Math.min(products.count ?? 0, 4);
    await page.goto(`/characters/${type.toLowerCase()}`);
    const section = page.locator("#related-title ~ div");
    if (wantPosts + wantProducts === 0) {
      await expect(page.locator("#related-title"), type).toHaveCount(0);
      continue;
    }
    await expect(page.locator("#related-title"), type).toHaveCount(1);
    await expect(
      page.locator('#related-title ~ div a[href^="/contents/"]'),
      `${type} posts`,
    ).toHaveCount(wantPosts);
    await expect(
      page.locator('#related-title ~ div a[href^="/shop/"]:not([href^="/shop?"])'),
      `${type} products`,
    ).toHaveCount(wantProducts);
    if (wantPosts > 0) {
      await expect(section.getByRole("link", { name: "ดูทั้งหมด" }).first()).toHaveAttribute(
        "href",
        `/contents?character=${type}`,
      );
    }
  }
});
