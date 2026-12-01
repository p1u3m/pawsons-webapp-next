import { test, expect } from "@playwright/test";

test("home: headline and one primary button to the quiz, with a way to every friend", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /คุณคือตัวละคร/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "เริ่มทำควิซ" })).toHaveAttribute("href", "/quiz");
  const all = page.getByRole("link", { name: "ดูทั้งหมด" });
  await expect(all).toHaveCount(2);
  await expect(all.first()).toHaveAttribute("href", "/houses");
  await expect(all.last()).toHaveAttribute("href", "/characters");
});

test("home: every link in the page content leads to a page that exists", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page
    .locator("main a[href^='/']")
    .evaluateAll((els) => els.map((e) => e.getAttribute("href") ?? ""));
  for (const href of [...new Set(hrefs)]) {
    const response = await page.request.get(href);
    expect(response.status(), href).toBeLessThan(400);
  }
});

test("home: five friends from all four houses stand in the hero, every picture drawn", async ({
  page,
}) => {
  await page.goto("/");
  const row = page.locator("main ul[aria-hidden=true]").first();
  const pictures = row.locator("img");
  await expect(pictures).toHaveCount(5);
  for (const picture of await pictures.all()) {
    await expect(picture).toBeVisible();
    await expect
      .poll(() => picture.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
      .toBe(true);
  }
});

test("home fits a phone: no sideways scroll at 320px and the houses sit in two columns", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  const lefts = await page
    .locator("main a[href^='/houses/']")
    .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().left));
  expect(new Set(lefts.map((x) => Math.round(x))).size).toBe(2);
});

test("home: the facts come from the data, and the steps, four houses and share card are there", async ({
  page,
}) => {
  await page.goto("/");
  const facts = page.getByRole("list", { name: "ควิซนี้มี" });
  await expect(facts).toContainText("16 ตัวละคร");
  await expect(facts).toContainText("4 บ้าน");
  await expect(page.getByRole("heading", { level: 2, name: "ง่ายๆ แค่สามขั้น" })).toBeVisible();
  const houses = page.locator("main a[href^='/houses/']");
  await expect(houses).toHaveCount(4);
  await expect(houses.first()).toHaveAttribute("href", "/houses/lavender");
  await expect(page.getByRole("link", { name: "ดูผลตัวอย่าง" })).toHaveAttribute(
    "href",
    "/results/infp",
  );
  await expect(page.locator("h1")).toHaveCount(1);
});
