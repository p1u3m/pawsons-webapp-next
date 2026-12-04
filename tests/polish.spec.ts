import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

test("uppercase character links move to the lowercase page", async ({ page }) => {
  for (const base of ["characters", "results", "share"]) {
    const response = await page.goto(`/${base}/INFP`);
    expect(response?.status(), base).toBe(200);
    expect(page.url(), base).toMatch(new RegExp(`/${base}/infp$`));
  }
});

test("the house card on the result page names the house and its other friends", async ({
  page,
}) => {
  await page.goto("/results/infp");
  await expect(
    page.getByRole("link", { name: "บ้าน Clover พบ Luna, Alfred และ Penny" }),
  ).toBeVisible();
});

test("the share page starts with its h1, the card preview has no heading", async ({ page }) => {
  await page.goto("/share/infp");
  // The page streams in after the loading skeleton: wait for the real heading.
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const levels = await page
    .locator("main")
    .getByRole("heading")
    .evaluateAll((els) => els.map((e) => e.tagName));
  expect(levels[0]).toBe("H1");
  expect(levels).not.toContain("H2");
});

test("quiz: going back to the start screen puts focus on its heading", async ({ page }) => {
  await page.goto("/quiz");
  await page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" }).click();
  await page.getByRole("button", { name: "ย้อนกลับ" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /เพื่อนตัวไหน/ })).toBeFocused();
});

test("quiz: each step is announced once (heading focus), not again by a live region", async ({
  page,
}) => {
  await page.goto("/quiz");
  await page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" }).click();
  await expect(page.locator("main [aria-live]")).toHaveCount(0);
});

test("quiz: the last button can only send you to the result once", async ({ page }) => {
  await page.goto("/quiz");
  await page.evaluate(() =>
    sessionStorage.setItem(
      "pawsons-quiz",
      JSON.stringify({ started: true, step: 6, answers: Array(7).fill(1) }),
    ),
  );
  await page.reload();
  const last = page.getByRole("button", { name: "ดูเพื่อนของคุณ" });
  await last.click();
  await expect(last).toBeDisabled();
  await expect(page).toHaveURL(/\/results\/infp/);
});

test("source: no deprecated Image priority prop and no leftover gradient helpers", () => {
  for (const file of [
    "src/components/quiz/quiz-start.tsx",
    "src/app/[lang]/results/[type]/page.tsx",
  ]) {
    expect(readFileSync(file, "utf8"), file).not.toMatch(/\bpriority\b/);
  }
  const data = readFileSync("src/lib/data.ts", "utf8");
  expect(data).not.toMatch(/houseBackground|gradientStart|gradientEnd/);
});

test("source: the house tint classes are written once", () => {
  for (const file of ["src/app/[lang]/houses/page.tsx"]) {
    expect(readFileSync(file, "utf8"), file).not.toContain('"bg-lavender", "bg-clover"');
  }
});

test("character pictures are served as they are, not redirected", async ({ request, page }) => {
  for (const file of [
    "/characters/06_INFP.png",
    "/characters/faces/INFP.png",
    "/characters/reference/chibis/INFP.webp",
  ]) {
    const response = await request.get(file, { maxRedirects: 0 });
    expect(response.status(), file).toBe(200);
  }
  // And every picture on the list page really loads. The houses below the first load as they
  // come near, so scroll through the page first.
  await page.goto("/characters");
  const images = page.locator("main img");
  await expect(images.first()).toBeVisible();
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
  });
  await expect
    .poll(() => images.evaluateAll((els) => els.every((el) => (el as HTMLImageElement).complete)))
    .toBe(true);
  const broken = await images.evaluateAll(
    (els) =>
      els.filter(
        (el) => !(el as HTMLImageElement).complete || (el as HTMLImageElement).naturalWidth === 0,
      ).length,
  );
  expect(broken).toBe(0);
});
