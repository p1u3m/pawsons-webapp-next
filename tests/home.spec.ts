import { test, expect, type Page } from "@playwright/test";

const KEY = "pawsons:quiz-result";

/** Give this browser a saved quiz result before the page loads. */
async function withResult(page: Page, type: string) {
  await page.addInitScript(
    ([key, value]) => window.localStorage.setItem(key, value),
    [KEY, JSON.stringify({ type, at: Date.now() })],
  );
}

test("home before the quiz: the hero alone, one button to the quiz, no footer", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /คุณคือตัวละคร/ })).toBeVisible();
  const quiz = page.locator("main").getByRole("link", { name: "เริ่มทำควิซ" });
  await expect(quiz).toHaveCount(1);
  await expect(quiz).toHaveAttribute("href", "/quiz");
  const facts = page.getByRole("list", { name: "ควิซนี้มี" });
  await expect(facts).toContainText("16 ตัวละคร");
  await expect(facts).toContainText("4 บ้าน");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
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

test("home fits a phone: the hero is the whole page, the room fills the first screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const hero = await page.evaluate(() => ({
    x: document.documentElement.scrollWidth - window.innerWidth,
    y: document.documentElement.scrollHeight - window.innerHeight,
  }));
  expect(hero.x, "hero sideways").toBeLessThanOrEqual(0);
  expect(hero.y, "hero down").toBeLessThanOrEqual(0);

  await withResult(page, "ESFJ");
  await page.goto("/");
  // The room is labelled by its heading, "Julian ESFJ" (the sign-in prompt also names Julian).
  const room = page.getByRole("region", { name: /^Julian/ });
  await expect(room).toBeVisible();
  const box = (await room.boundingBox())!;
  expect(Math.round(box.y)).toBe(0);
  expect(Math.round(box.height)).toBe(720);
  const x = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(x, "room sideways").toBeLessThanOrEqual(0);
});

test("home after the quiz: the character greets you and leads on", async ({ page }) => {
  await withResult(page, "INTJ");
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Caine/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /คุณคือตัวละคร/ })).toBeHidden();
  const main = page.locator("main");
  // One of Caine's three lines, whatever the hour.
  await expect(
    main.getByText(/เช้านี้ไม่ต้องวางแผน|พักสายตาสักนิด|แผนพรุ่งนี้รอได้/),
  ).toBeVisible();
  await expect(main.getByRole("link", { name: "ไปหน้าของ Caine" })).toHaveAttribute(
    "href",
    "/characters/intj",
  );
  // The corner belongs to the language switch: no share button over the sky.
  await expect(main.getByRole("link", { name: "แชร์ผล" })).toHaveCount(0);
  await expect(main.getByRole("link", { name: "ทำควิซใหม่" })).toHaveCount(0);
  await expect(main.getByRole("link", { name: "เลื่อนดูวันนี้" })).toHaveAttribute(
    "href",
    "#today",
  );
});

test("home after the quiz: today's section with a quote, stories, the book and housemates", async ({
  page,
}) => {
  await withResult(page, "INTJ");
  await page.goto("/");
  const today = page.getByRole("region", { name: "วันนี้ของคุณ" });
  await expect(today.getByRole("heading", { level: 2, name: "วันนี้ของคุณ" })).toBeVisible();
  // A visitor is asked to sign in for the book.
  await expect(today.getByRole("link", { name: "เข้าสู่ระบบด้วย Google" })).toBeVisible();
  // The three other Lavender friends.
  // Exact names: the book card also mentions the character ("สมุดของ Caine ...").
  for (const name of ["Mavis", "Conrad", "Felix"]) {
    await expect(today.getByRole("link", { name, exact: true })).toHaveAttribute(
      "href",
      /^\/characters\//,
    );
  }
  await expect(today.getByRole("link", { name: "Caine", exact: true })).toHaveCount(0);
});

test("home: a saved value that is not a character shows the hero", async ({ page }) => {
  await withResult(page, "XXXX");
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /คุณคือตัวละคร/ })).toBeVisible();
});

test("finishing the quiz makes home open on that character's room", async ({ page }) => {
  await page.goto("/quiz");
  await page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" }).click();
  for (let i = 0; i < 7; i++) {
    await page.getByRole("radio").nth(1).check();
    await page.getByRole("button", { name: i === 6 ? "ดูเพื่อนของคุณ" : "ข้อต่อไป" }).click();
  }
  await expect(page).toHaveURL(/\/results\/infp$/);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Kumo/ })).toBeVisible();
});

test("home: every link in the page content leads to a page that exists", async ({ page }) => {
  for (const type of [null, "INFP"]) {
    if (type) await withResult(page, type);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const hrefs = await page
      .locator("main a[href^='/']:visible:not([href^='/auth/'])")
      .evaluateAll((els) => els.map((e) => e.getAttribute("href") ?? ""));
    for (const href of [...new Set(hrefs)]) {
      const response = await page.request.get(href);
      expect(response.status(), href).toBeLessThan(400);
    }
  }
});
