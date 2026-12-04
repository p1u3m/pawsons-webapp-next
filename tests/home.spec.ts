import { test, expect, type Page } from "@playwright/test";
import { adminClient } from "./helpers/admin";
import { loadSupabaseEnv } from "./helpers/env";
import { createTestUser, deleteTestUser, signInBrowser } from "./helpers/test-user";

const KEY = "pawsons:quiz-result";

/** Give this browser a saved quiz result before the page loads. */
async function withResult(page: Page, type: string) {
  await page.addInitScript(
    ([key, value]) => window.localStorage.setItem(key, value),
    [KEY, JSON.stringify({ type, at: Date.now() })],
  );
}

const LOBBY = "เพื่อนของคุณกำลังรออยู่";

/** The quiz button on the lobby floor (the closing banner has one too). */
const liftButton = (page: Page) =>
  page.getByRole("region", { name: LOBBY }).getByRole("link", { name: "เริ่มทำควิซ" });

test("home before the quiz: the lift lobby, the houses, the steps, no footer", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: LOBBY })).toBeVisible();
  await expect(liftButton(page)).toHaveCount(1);
  await expect(liftButton(page)).toHaveAttribute("href", "/quiz");
  await expect(page.locator("h1")).toHaveCount(1);
  // The four houses with their sixteen friends, each leading to its page.
  const friends = page.getByRole("region", { name: "สี่บ้าน สิบหกเพื่อน" });
  for (const house of ["Lavender", "Clover", "Forget-me-not", "Dandelion"]) {
    await expect(friends.getByRole("heading", { level: 3, name: house })).toBeVisible();
  }
  await expect(friends.getByRole("link")).toHaveCount(16);
  await expect(friends.getByRole("link", { name: /^Luna/ })).toHaveAttribute(
    "href",
    "/characters/infj",
  );
  await expect(page.getByRole("region", { name: "ขึ้นลิฟต์ยังไง" })).toBeVisible();
  await expect(
    page.getByRole("region", { name: "ยังไม่รู้ว่าเป็นตัวไหน?" }).getByRole("link", {
      name: "เริ่มทำควิซ",
    }),
  ).toHaveAttribute("href", "/quiz");
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
});

test("home: the lift opens and takes you straight to the first question", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await liftButton(page).click();
  await expect(page).toHaveURL(/\/quiz$/);
  await expect(page.getByText("คำถามที่ 1 / 7")).toBeVisible();
  await expect(page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" })).toHaveCount(0);
});

test("home: with reduced motion the lift button goes to the first question at once", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await liftButton(page).click();
  await expect(page).toHaveURL(/\/quiz$/);
  await expect(page.getByText("คำถามที่ 1 / 7")).toBeVisible();
});

test("home fits a phone: the lobby fills the first screen, the room fills the first screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const sideways = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(sideways, "lobby sideways").toBeLessThanOrEqual(0);
  // The houses and the steps follow below; the whole lobby sits above the phone bar
  // on the first screen, on a small phone and a common one.
  for (const size of [
    { width: 320, height: 720 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(size);
    const lobby = (await page.getByRole("region", { name: LOBBY }).boundingBox())!;
    const bar = (await page
      .getByRole("navigation", { name: "Mobile Bottom Navigation" })
      .boundingBox())!;
    expect(
      lobby.y + lobby.height,
      `lobby above the phone bar at ${size.height}`,
    ).toBeLessThanOrEqual(bar.y);
  }
  await page.setViewportSize({ width: 320, height: 720 });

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
  await expect(page.getByRole("heading", { name: "เพื่อนของคุณกำลังรออยู่" })).toBeHidden();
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

test("home after the quiz: today's section with a quote, stories, the book and three friends", async ({
  page,
}) => {
  await withResult(page, "INTJ");
  await page.goto("/");
  const today = page.getByRole("region", { name: "วันนี้ของคุณ" });
  await expect(today.getByRole("heading", { level: 2, name: "วันนี้ของคุณ" })).toBeVisible();
  // A visitor is asked to sign in for the book.
  await expect(today.getByRole("link", { name: "เข้าสู่ระบบด้วย Google" })).toBeVisible();
  // Caine's three friends from other houses, each with its kind and leading to its page.
  for (const [kind, name, href] of [
    ["คู่ที่เข้ากันที่สุด", "Penny", "/characters/enfp"],
    ["คู่ปรับตัวป่วน", "Hanni", "/characters/esfp"],
    ["คนที่เห็นสิ่งที่เรามองข้าม", "Henry", "/characters/istj"],
  ]) {
    const card = today.getByRole("link", { name: new RegExp(`^${kind}\\s*${name}`) });
    await expect(card).toHaveAttribute("href", href);
  }
});

test("home: a saved value that is not a character shows the hero", async ({ page }) => {
  await withResult(page, "XXXX");
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 1, name: "เพื่อนของคุณกำลังรออยู่" }),
  ).toBeVisible();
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

test.describe("home hub for a member", () => {
  test.skip(
    !loadSupabaseEnv().url || !adminClient(),
    "needs .env.local with the Supabase keys and the service role key",
  );

  test("today's missions tick as the member does them", async ({ page, context }) => {
    const user = await createTestUser();
    try {
      await signInBrowser(context, user);
      await withResult(page, "INFP");
      await page.goto("/");
      const today = page.getByRole("region", { name: "วันนี้ของคุณ" });
      await expect(today.getByRole("heading", { name: "ภารกิจวันนี้" })).toBeVisible();
      await expect(today.getByText("0/3")).toBeVisible();
      await today.getByRole("button", { name: "รับเลย" }).click();
      await expect(today.getByText("1/3")).toBeVisible();
      await expect(page.getByRole("button", { name: "รับเหรียญวันนี้แล้ว" })).toBeDisabled();
      // No shop, saved stories, orders or new-from-everyone blocks on the home page.
      for (const name of ["ที่บันทึกไว้อ่านต่อ", "ออเดอร์ของฉัน", "เรื่องใหม่จากทุกบ้าน"]) {
        await expect(today.getByRole("heading", { name })).toHaveCount(0);
      }
    } finally {
      await deleteTestUser(user);
    }
  });
});
