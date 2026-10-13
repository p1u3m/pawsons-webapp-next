import { test, expect } from "@playwright/test";
import { loadSupabaseEnv } from "./helpers/env";

const { url, key } = loadSupabaseEnv();
test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

test("contents: one h1, eight cards, each linking to its own page", async ({ page }) => {
  await page.goto("/contents");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  const cards = page.locator("main ul a[href^='/contents/']");
  await expect(cards).toHaveCount(8);
  for (const href of await cards.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
    expect(href).toMatch(/^\/contents\/[1-9]\d*$/);
  }
});

test("contents: the category chips filter the list and say which one is on", async ({ page }) => {
  await page.goto("/contents");
  const cards = page.locator("main ul a[href^='/contents/']");
  const all = page.getByRole("button", { name: "ทั้งหมด" });
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "คำคม" }).click();
  await expect(cards).toHaveCount(4);
  await expect(page.getByRole("button", { name: "คำคม" })).toHaveAttribute("aria-pressed", "true");
  await expect(all).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "สถานการณ์" }).click();
  await expect(cards).toHaveCount(4);
  await all.click();
  await expect(cards).toHaveCount(8);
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

test("design page: a post without a cover shows the character's face, not an empty frame", async ({
  page,
}) => {
  await page.goto("/design");
  const card = page.getByTestId("content-card-nocover");
  await expect(card).toBeVisible();
  await expect(card.locator("img")).toHaveCount(1);
  expect(
    await card.locator("img").evaluate((i: HTMLImageElement) => i.naturalWidth),
  ).toBeGreaterThan(0);
  await expect(card.getByText("INTJ")).toBeVisible();
});
