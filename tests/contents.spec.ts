import { test, expect } from "@playwright/test";
import { loadSupabaseEnv } from "./helpers/env";
import { countPosts, shown } from "./helpers/content-counts";
import { skipWhenSamplesPresent } from "./helpers/samples";

const { url, key } = loadSupabaseEnv();
test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

test("contents: one h1, a page of cards, each linking to its own page", async ({ page }) => {
  await skipWhenSamplesPresent();
  await page.goto("/contents");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  const cards = page.locator("main ul a[href^='/contents/']");
  await expect(cards).toHaveCount(shown(await countPosts()));
  for (const href of await cards.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
    expect(href).toMatch(/^\/contents\/[1-9]\d*$/);
  }
});

test("contents: the category chips filter the list and say which one is on", async ({ page }) => {
  await skipWhenSamplesPresent();
  await page.goto("/contents");
  const cards = page.locator("main ul a[href^='/contents/']");
  const count = page.getByRole("status").filter({ hasText: "เรื่อง" });
  const all = page.getByRole("button", { name: "ทั้งหมด", exact: true });
  await expect(all).toHaveAttribute("aria-pressed", "true");
  const quotes = await countPosts({ category: "quote" });
  const situations = await countPosts({ category: "situation" });
  await page.getByRole("button", { name: "คำคม" }).click();
  await expect(cards).toHaveCount(shown(quotes));
  await expect(count).toHaveText(`${quotes} เรื่อง`);
  await expect(page.getByRole("button", { name: "คำคม" })).toHaveAttribute("aria-pressed", "true");
  await expect(all).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "สถานการณ์" }).click();
  await expect(cards).toHaveCount(shown(situations));
  await expect(count).toHaveText(`${situations} เรื่อง`);
  await all.click();
  await expect(cards).toHaveCount(shown(quotes + situations));
});

test("contents: every card says its language, in that language", async ({ page }) => {
  await skipWhenSamplesPresent();
  await page.goto("/contents");
  const cards = page.locator("main ul a[href^='/contents/']");
  await expect(cards).toHaveCount(shown(await countPosts()));
  const tags = cards.locator("[data-language]");
  await expect(tags).toHaveCount(await cards.count());
  for (const tag of await tags.all()) {
    const th = (await tag.getAttribute("data-language")) === "th";
    await expect(tag).toHaveText(th ? "ไทย" : "English");
    if (!th) await expect(tag).toHaveAttribute("lang", "en");
  }
});

test("contents: one filter bar, the language switch beside the categories, and a live count", async ({
  page,
}) => {
  await skipWhenSamplesPresent();
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/contents");
  const categories = page.getByRole("group", { name: "กรองตามหมวด" });
  const languages = page.getByRole("group", { name: "กรองตามภาษา" });
  const catBox = (await categories.boundingBox())!;
  const langBox = (await languages.boundingBox())!;
  // Same row on desktop, the language switch on the right.
  expect(Math.abs(catBox.y + catBox.height / 2 - (langBox.y + langBox.height / 2))).toBeLessThan(8);
  expect(langBox.x).toBeGreaterThan(catBox.x + catBox.width);
  // No row titles any more: the switch reads as language on its own.
  await expect(page.getByText("หมวด", { exact: true })).toHaveCount(0);
  await expect(page.getByText("ภาษา", { exact: true })).toHaveCount(0);

  const count = page.getByRole("status").filter({ hasText: "เรื่อง" });
  await expect(count).toHaveText(`${await countPosts()} เรื่อง`);
  await expect(count).toBeVisible();
  await languages.getByRole("button", { name: "English" }).click();
  await expect(count).toHaveText(`${await countPosts({ language: "en" })} เรื่อง`);
});

test("contents: the language chips filter too, together with the category", async ({ page }) => {
  await skipWhenSamplesPresent();
  await page.goto("/contents");
  const cards = page.locator("main ul a[href^='/contents/']");
  const languages = page.getByRole("group", { name: "กรองตามภาษา" });
  const anyLanguage = languages.getByRole("button", { name: "ทุกภาษา" });
  await expect(anyLanguage).toHaveAttribute("aria-pressed", "true");

  await languages.getByRole("button", { name: "English" }).click();
  await expect(cards).toHaveCount(shown(await countPosts({ language: "en" })));
  await expect(cards.locator("[data-language='th']")).toHaveCount(0);
  await expect(anyLanguage).toHaveAttribute("aria-pressed", "false");

  // Thai quotes: there are none, so a calm note and a way back.
  expect(await countPosts({ category: "quote", language: "th" })).toBe(0);
  await languages.getByRole("button", { name: "ไทย" }).click();
  await page.getByRole("button", { name: "คำคม" }).click();
  await expect(cards).toHaveCount(0);
  await expect(page.getByText("ยังไม่มีเรื่องที่ตรงกับตัวกรองนี้")).toBeVisible();
  await page.getByRole("button", { name: "ดูทั้งหมด" }).click();
  await expect(cards).toHaveCount(shown(await countPosts()));
  await expect(anyLanguage).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "ทั้งหมด", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await languages.getByRole("button", { name: "ไทย" }).click();
  await expect(cards).toHaveCount(shown(await countPosts({ language: "th" })));
});

test("contents: cover pictures load, and the page never scrolls sideways at 360px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/contents");
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
  });
  await page.waitForTimeout(500);
  const broken = await page
    .locator("main ul img")
    .evaluateAll(
      (imgs) =>
        imgs.filter(
          (i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth === 0,
        ).length,
    );
  expect(broken).toBe(0);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("design page: a post without a cover shows a quiet icon, not the character's face", async ({
  page,
}) => {
  await page.goto("/design");
  const card = page.getByTestId("content-card-nocover");
  await expect(card).toBeVisible();
  await expect(card.locator("img")).toHaveCount(0);
  await expect(card.locator("[data-placeholder] svg")).toBeVisible();
  await expect(card.getByText("INTJ")).toBeVisible();
});

test("a post page shows its title, who it is about and a way back", async ({ page }) => {
  await page.goto("/contents");
  const first = page.locator("main ul a[href^='/contents/']").first();
  const href = (await first.getAttribute("href"))!;
  await first.click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("link", { name: /กลับ/ })).toHaveAttribute("href", "/contents");
  await expect(page.locator("main a[href^='/characters/']")).toHaveCount(1);
  await expect(page.locator("main article [data-language]")).toHaveCount(1);
});

test("a quote post shows the quote and its author; a situation shows its two lines", async ({
  page,
}) => {
  await page.goto("/contents");
  await page.getByRole("button", { name: "คำคม" }).click();
  await page.locator("main ul a[href^='/contents/']").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("“");
  await page.goBack();
  await page.getByRole("button", { name: "สถานการณ์" }).click();
  await page.locator("main ul a[href^='/contents/']").first().click();
  await expect(page.locator("main article p")).not.toHaveCount(0);
});

// This route keeps dynamicParams on, so posts added later get a page without a rebuild.
// A production server renders an unknown id fully and answers 404. The dev server streams
// every page (status fixed at 200 first), so there the check is the noindex not-found page.
// Run with PW_PROD=1 against `next start -p 3100` to check the real status.
const prod = process.env.PW_PROD === "1";

for (const bad of ["abc", "0", "-1", "1.5", "99999999999", "2147483648", "999999"]) {
  test(`a post id that cannot exist answers 404: /contents/${bad}`, async ({ page }) => {
    const response = await page.goto(`/contents/${bad}`);
    if (prod) expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "ดูเหมือนเราจะหลงทางนิดหน่อย" })).toBeVisible();
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).not.toHaveCount(0);
  });
}
