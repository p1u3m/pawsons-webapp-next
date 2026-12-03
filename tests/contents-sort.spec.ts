import { test, expect } from "@playwright/test";
import { countPosts, postIds, shown } from "./helpers/content-counts";
import { sortPosts } from "../src/lib/contents-sort";
import type { ContentRow } from "../src/lib/posts";
import { loadSupabaseEnv } from "./helpers/env";
import { pick, pill } from "./helpers/pick";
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
    like_count: 0,
  };
}

const ids = (rows: ContentRow[]) => rows.map((r) => r.id);

test("sortPosts: newest and oldest follow the id, and the list is not changed", () => {
  const all = [post(2, "ESFP"), post(5, "INTJ"), post(1, "INTJ"), post(4, "ENTP")];
  expect(ids(sortPosts(all, "newest"))).toEqual([5, 4, 2, 1]);
  expect(ids(sortPosts(all, "oldest"))).toEqual([1, 2, 4, 5]);
  expect(ids(all)).toEqual([2, 5, 1, 4]);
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
    const faces = page.getByRole("group", { name: "กรองตามตัวละคร" });
    const everyone = faces.getByRole("button", { name: "ทุกตัว" });
    const caine = faces.getByRole("button", { name: "Caine" });
    await expect(everyone).toHaveAttribute("aria-pressed", "true");
    await caine.click();
    const intj = await countPosts({ character: "INTJ" });
    await expect(count).toHaveText(`${intj} เรื่อง`);
    await expect(cards).toHaveCount(shown(intj));
    // Cards carry no name, so check each one links to one of INTJ's posts.
    const intjIds = await postIds("INTJ");
    const cardIds = await cards.evaluateAll((els) =>
      els.map((e) => Number(e.getAttribute("href")!.split("/").pop())),
    );
    expect(cardIds.filter((id) => !intjIds.has(id))).toEqual([]);
    // Together with the category and the sort.
    await page.getByRole("button", { name: "สถานการณ์" }).click();
    await pick(page, "เรียงตาม", "เก่าสุด");
    const situations = await countPosts({ character: "INTJ", category: "situation" });
    await expect(count).toHaveText(`${situations} เรื่อง`);
    await expect(caine).toHaveAttribute("aria-pressed", "true");
    // Back to everyone.
    await everyone.click();
    await page.getByRole("button", { name: "ทั้งหมด", exact: true }).click();
    await expect(count).toHaveText(`${await countPosts()} เรื่อง`);
  });

  test("the faces row and the sort pill fit a 360px screen", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/contents");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
    await expect(
      page.getByRole("group", { name: "กรองตามตัวละคร" }).getByRole("button", { name: "ทุกตัว" }),
    ).toBeVisible();
  });
});

test.describe("contents sort", () => {
  test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

  test("the sort menu orders the cards and works with the filters", async ({ page }) => {
    await skipWhenSamplesPresent();
    await page.goto("/contents");
    const cards = page.locator("main ul a[href^='/contents/']");
    const sort = pill(page, "เรียงตาม");
    const idsOnPage = async () =>
      (await cards.evaluateAll((els) => els.map((e) => e.getAttribute("href")))).map((h) =>
        Number(h!.split("/").pop()),
      );
    await expect(sort).toHaveAccessibleName("เรียงตาม: ล่าสุด");
    await expect(cards).toHaveCount(shown(await countPosts()));
    const newest = await idsOnPage();
    expect(newest).toEqual([...newest].sort((a, b) => b - a));
    await pick(page, "เรียงตาม", "เก่าสุด");
    await expect(cards).toHaveCount(shown(await countPosts()));
    const oldest = await idsOnPage();
    expect(oldest).toEqual([...oldest].sort((a, b) => a - b));
    expect(oldest[0]).toBeLessThan(newest[0]);
    // The filters still apply on top of the chosen order.
    await page.getByRole("button", { name: "สถานการณ์" }).click();
    await expect(page.getByRole("status").filter({ hasText: "เรื่อง" })).toBeVisible();
    await expect(sort).toHaveAccessibleName("เรียงตาม: เก่าสุด");
  });

  test("the sort menu fits a 360px screen", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/contents");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
    await expect(pill(page, "เรียงตาม")).toBeVisible();
  });
});
