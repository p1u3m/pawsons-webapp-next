import { test, expect } from "@playwright/test";

test("/characters: sixteen friends, and the house chips narrow the list to four", async ({
  page,
}) => {
  await page.goto("/characters");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.locator('main a[href^="/characters/"]')).toHaveCount(16);
  const filters = page.getByRole("group", { name: "กรองตามบ้าน" });
  for (const name of ["Lavender", "Clover", "Forget-me-not", "Dandelion"]) {
    await filters.getByRole("button", { name }).click();
    await expect(page.locator('main a[href^="/characters/"]'), name).toHaveCount(4);
  }
  await filters.getByRole("button", { name: "ทั้งหมด" }).click();
  await expect(page.locator('main a[href^="/characters/"]')).toHaveCount(16);
});

test("character tiles go to the profile and the profile shows its sections", async ({ page }) => {
  await page.goto("/characters");
  await page.getByRole("link", { name: /Kumo/ }).click();
  await expect(page).toHaveURL(/\/characters\/infp$/);
  await expect(page.getByRole("heading", { level: 1, name: /Kumo/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "รู้จัก Kumo" })).toBeVisible();
  await expect(page.getByRole("link", { name: "เริ่มทำควิซ" })).toHaveAttribute("href", "/quiz");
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

test("a profile has two pattern tiles, far apart (hero and closing invite); the list has none", async ({
  page,
}) => {
  await page.goto("/characters");
  await expect(page.locator(".pattern-tile")).toHaveCount(0);
  await page.goto("/characters/infp");
  await expect(page.locator(".pattern-tile")).toHaveCount(2);
});

const allTypes = [
  "intj", "intp", "entj", "entp", "infj", "infp", "enfj", "enfp",
  "istj", "isfj", "estj", "esfj", "istp", "isfp", "estp", "esfp",
]; // prettier-ignore

test("every profile has four picture cards, each with its animated picture", async ({
  page,
  request,
}) => {
  for (const type of allTypes) {
    await page.goto(`/characters/${type}`);
    const cards = page.locator("#sections-title ~ ul > li");
    await expect(cards, type).toHaveCount(4);
    await expect(cards.locator("h3"), type).toHaveCount(4);
    for (let i = 1; i <= 4; i++) {
      const res = await request.get(`/characters/reference/extra/${type.toUpperCase()}-${i}.webp`);
      expect(res.status(), `${type}-${i}`).toBe(200);
      expect(res.headers()["content-type"]).toBe("image/webp");
    }
  }
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test.describe(`picture cards, reduced motion: ${reducedMotion}`, () => {
    test.use({ reducedMotion });
    test("the animated picture is always used", async ({ page }) => {
      await page.goto("/characters/intj");
      const img = page.locator("#sections-title ~ ul img").first();
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((e: HTMLImageElement) => e.currentSrc))
        .toMatch(/INTJ-1\.webp$/);
    });
  });
}
