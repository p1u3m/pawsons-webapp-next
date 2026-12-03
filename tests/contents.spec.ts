import { test, expect, type Page } from "@playwright/test";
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

/** Show the site in English for this page, as the TH | ENG switch does. */
async function useEnglish(page: Page, baseURL: string | undefined) {
  await page.context().addCookies([{ name: "lang", value: "en", url: baseURL! }]);
}

test("contents: the category chips filter the list and say which one is on", async ({
  page,
  baseURL,
}) => {
  await skipWhenSamplesPresent();
  // English: the language with posts in both categories.
  const quotes = await countPosts({ category: "quote", language: "en" });
  const situations = await countPosts({ category: "situation", language: "en" });
  test.skip(quotes === 0 || situations === 0, "needs English posts in both categories");
  await useEnglish(page, baseURL);
  await page.goto("/contents");
  const cards = page.locator("main ul a[href^='/contents/']");
  const count = page.getByRole("status").filter({ hasText: /stor/ });
  const all = page
    .getByRole("group", { name: "Filter by category" })
    .getByRole("button", { name: "All", exact: true });
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Quotes" }).click();
  await expect(cards).toHaveCount(shown(quotes));
  await expect(count).toHaveText(`${quotes} ${quotes === 1 ? "story" : "stories"}`);
  await expect(page.getByRole("button", { name: "Quotes" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(all).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Stories", exact: true }).click();
  await expect(cards).toHaveCount(shown(situations));
  await all.click();
  await expect(cards).toHaveCount(shown(quotes + situations));
});

test("contents: cards show the picture and title only, no name or tags", async ({ page }) => {
  await skipWhenSamplesPresent();
  await page.goto("/contents");
  const cards = page.locator("main ul a[href^='/contents/']");
  await expect(cards).toHaveCount(shown(await countPosts()));
  await expect(cards.locator("[data-language]")).toHaveCount(0);
});

test("contents: only stories in the site's language, with no language filter", async ({
  page,
  baseURL,
}) => {
  await skipWhenSamplesPresent();
  await page.goto("/contents");
  await expect(page.getByRole("group", { name: "กรองตามภาษา" })).toHaveCount(0);
  const count = page.getByRole("status").filter({ hasText: "เรื่อง" });
  await expect(count).toHaveText(`${await countPosts({ language: "th" })} เรื่อง`);
  // Thai has no quotes, so its category switch does not offer them.
  expect(await countPosts({ category: "quote", language: "th" })).toBe(0);
  await expect(page.getByRole("button", { name: "คำคม" })).toHaveCount(0);

  await useEnglish(page, baseURL);
  await page.goto("/contents");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Stories from the friends/);
  const english = await countPosts({ language: "en" });
  await expect(page.getByRole("status").filter({ hasText: /stor/ })).toHaveText(
    `${english} ${english === 1 ? "story" : "stories"}`,
  );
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
  baseURL,
}) => {
  // Quotes are in English only.
  await useEnglish(page, baseURL);
  await page.goto("/contents");
  await page.getByRole("button", { name: "Quotes" }).click();
  await page.locator("main ul a[href^='/contents/']").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("“");
  await page.goBack();
  await page.getByRole("button", { name: "Stories", exact: true }).click();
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
