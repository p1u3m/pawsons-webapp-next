import { test, expect } from "@playwright/test";
import { countPosts, shown } from "./helpers/content-counts";
import { sortPosts } from "../src/lib/contents-sort";
import type { ContentRow } from "../src/lib/posts";
import { loadSupabaseEnv } from "./helpers/env";
import { skipWhenSamplesPresent } from "./helpers/samples";

function post(id: number, character_type: string): ContentRow {
  return {
    id,
    character_type,
    category: "situation",
    language: "th",
    title: `post ${id}`,
    body_1: null,
    body_2: null,
    quote_author: null,
    situation_no: null,
    cover_image_url: null,
    created_at: "2026-01-01T00:00:00Z",
  };
}

const ids = (rows: ContentRow[]) => rows.map((r) => r.id);

test("sortPosts: newest and oldest follow the id; by character follows the 16 types, newest first inside one", () => {
  const all = [post(2, "ESFP"), post(5, "INTJ"), post(1, "INTJ"), post(4, "ENTP"), post(3, "XXXX")];
  expect(ids(sortPosts(all, "newest"))).toEqual([5, 4, 3, 2, 1]);
  expect(ids(sortPosts(all, "oldest"))).toEqual([1, 2, 3, 4, 5]);
  // INTJ, ENTP, ESFP in the characters' order; an unknown type goes last.
  expect(ids(sortPosts(all, "character"))).toEqual([5, 1, 4, 2, 3]);
  expect(ids(all)).toEqual([2, 5, 1, 4, 3]);
});

const { url, key } = loadSupabaseEnv();

test.describe("contents character filter", () => {
  test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

  test("choosing a character shows only its posts, with the other filters and the sort", async ({
    page,
  }) => {
    await skipWhenSamplesPresent();
    await page.goto("/contents");
    const cards = page.locator("main ul a[href^='/contents/']");
    const count = page.getByRole("status").filter({ hasText: "เรื่อง" });
    const character = page.getByLabel(/^ตัวละคร/);
    await expect(character).toHaveValue("all");
    await character.selectOption("INTJ");
    const intj = await countPosts({ character: "INTJ" });
    await expect(count).toHaveText(`${intj} เรื่อง`);
    await expect(cards).toHaveCount(shown(intj));
    for (const badge of await cards.getByText("INTJ", { exact: true }).all()) {
      await expect(badge).toBeVisible();
    }
    await expect(cards.getByText("INTJ", { exact: true })).toHaveCount(shown(intj));
    // Together with the category and the sort.
    await page.getByRole("button", { name: "คำคม" }).click();
    await page.getByLabel("เรียงตาม").selectOption("oldest");
    const quotes = await countPosts({ character: "INTJ", category: "quote" });
    await expect(count).toHaveText(`${quotes} เรื่อง`);
    await expect(character).toHaveValue("INTJ");
    // Back to everyone.
    await character.selectOption("all");
    await page.getByRole("button", { name: "ทั้งหมด", exact: true }).click();
    await expect(count).toHaveText(`${await countPosts()} เรื่อง`);
  });

  test("the two menus fit a 360px screen", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/contents");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
    await expect(page.getByLabel(/^ตัวละคร/)).toBeVisible();
  });
});

test.describe("contents sort", () => {
  test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

  test("the sort menu orders the cards and works with the filters", async ({ page }) => {
    await skipWhenSamplesPresent();
    await page.goto("/contents");
    const cards = page.locator("main ul a[href^='/contents/']");
    const sort = page.getByLabel("เรียงตาม");
    const idsOnPage = async () =>
      (await cards.evaluateAll((els) => els.map((e) => e.getAttribute("href")))).map((h) =>
        Number(h!.split("/").pop()),
      );
    await expect(sort).toHaveValue("newest");
    await expect(cards).toHaveCount(12);
    const newest = await idsOnPage();
    expect(newest).toEqual([...newest].sort((a, b) => b - a));
    await sort.selectOption("oldest");
    await expect(cards).toHaveCount(12);
    const oldest = await idsOnPage();
    expect(oldest).toEqual([...oldest].sort((a, b) => a - b));
    expect(oldest[0]).toBeLessThan(newest[0]);
    await sort.selectOption("character");
    await expect(cards.first().getByText("INTJ", { exact: true })).toBeVisible();
    // The filters still apply on top of the chosen order.
    await page.getByRole("button", { name: "คำคม" }).click();
    await expect(page.getByRole("status").filter({ hasText: "เรื่อง" })).toBeVisible();
    await expect(sort).toHaveValue("character");
  });

  test("the sort menu fits a 360px screen", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/contents");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
    await expect(page.getByLabel("เรียงตาม")).toBeVisible();
  });
});
