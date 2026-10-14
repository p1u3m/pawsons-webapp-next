import { test, expect } from "@playwright/test";

test("/characters: one region per house, four friends each", async ({ page }) => {
  await page.goto("/characters");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  const names = ["Lavender", "Clover", "Forget-me-not", "Dandelion"];
  for (const name of names) {
    const region = page.getByRole("region", { name: new RegExp(name) });
    await expect(region.locator('a[href^="/characters/"]')).toHaveCount(4);
  }
  await expect(page.locator('main a[href^="/characters/"]')).toHaveCount(16);
});

test("character tiles go to the profile and the profile shows its sections", async ({ page }) => {
  await page.goto("/characters");
  await page
    .getByRole("region", { name: /Clover/ })
    .getByRole("link", { name: /Kumo/ })
    .click();
  await expect(page).toHaveURL(/\/characters\/infp$/);
  await expect(page.getByRole("heading", { level: 1, name: /Kumo/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "รู้จัก Kumo" })).toBeVisible();
  await expect(page.getByRole("link", { name: "ค้นหาเพื่อนของคุณ" })).toHaveAttribute(
    "href",
    "/quiz",
  );
  // Four house mates, the current one marked.
  const mates = page
    .getByRole("region", { name: /Clover House/ })
    .locator('a[href^="/characters/"]');
  await expect(mates).toHaveCount(4);
  await expect(page.locator('a[aria-current="page"][href="/characters/infp"]')).toHaveCount(1);
});

test("previous and next wrap around the 16 friends", async ({ page }) => {
  await page.goto("/characters/intj");
  const pager = page.getByRole("navigation", { name: "ตัวละครก่อนหน้าและถัดไป" });
  await expect(pager.getByRole("link").first()).toHaveAttribute("href", "/characters/esfp");
  await expect(pager.getByRole("link").last()).toHaveAttribute("href", "/characters/intp");
  await page.goto("/characters/esfp");
  await expect(
    page.getByRole("navigation", { name: "ตัวละครก่อนหน้าและถัดไป" }).getByRole("link").last(),
  ).toHaveAttribute("href", "/characters/intj");
});

test("an unknown character lands on the not-found page", async ({ page }) => {
  const response = await page.goto("/characters/zzz");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "ดูเหมือนเราจะหลงทางนิดหน่อย" })).toBeVisible();
});

test("all 16 profiles render with their own name", async ({ page }) => {
  const types = [
    "intj",
    "intp",
    "entj",
    "entp",
    "infj",
    "infp",
    "enfj",
    "enfp",
    "istj",
    "isfj",
    "estj",
    "esfj",
    "istp",
    "isfp",
    "estp",
    "esfp",
  ];
  for (const type of types) {
    const response = await page.goto(`/characters/${type}`);
    expect(response?.status(), type).toBe(200);
    await expect(page.getByRole("heading", { level: 1 }), type).toContainText(type.toUpperCase());
  }
});

test("each profile and list has at most one pattern tile", async ({ page }) => {
  await page.goto("/characters");
  await expect(page.locator(".pattern-tile")).toHaveCount(0);
  await page.goto("/characters/infp");
  await expect(page.locator(".pattern-tile")).toHaveCount(1);
});

const allTypes = [
  "intj", "intp", "entj", "entp", "infj", "infp", "enfj", "enfp",
  "istj", "isfj", "estj", "esfj", "istp", "isfp", "estp", "esfp",
]; // prettier-ignore

test("every profile has four picture cards, each with its animated and still picture", async ({
  page,
  request,
}) => {
  for (const type of allTypes) {
    await page.goto(`/characters/${type}`);
    const cards = page.locator("#sections-title ~ ul > li");
    await expect(cards, type).toHaveCount(4);
    await expect(cards.locator("h3"), type).toHaveCount(4);
    for (let i = 1; i <= 4; i++) {
      for (const suffix of ["", ".poster"]) {
        const res = await request.get(
          `/characters/reference/extra/${type.toUpperCase()}-${i}${suffix}.webp`,
        );
        expect(res.status(), `${type}-${i}${suffix}`).toBe(200);
        expect(res.headers()["content-type"]).toBe("image/webp");
      }
    }
  }
});

test.describe("picture cards and motion", () => {
  test.use({ reducedMotion: "no-preference" });
  test("the animated picture is used when motion is allowed", async ({ page }) => {
    await page.goto("/characters/intj");
    const img = page.locator("#sections-title ~ ul img").first();
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((e: HTMLImageElement) => e.currentSrc))
      .toMatch(/INTJ-1\.webp$/);
  });
});

test.describe("picture cards under reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("the still picture is used", async ({ page }) => {
    await page.goto("/characters/intj");
    const img = page.locator("#sections-title ~ ul img").first();
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((e: HTMLImageElement) => e.currentSrc))
      .toMatch(/INTJ-1\.poster\.webp$/);
  });
});
