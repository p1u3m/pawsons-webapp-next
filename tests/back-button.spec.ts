import { test, expect } from "@playwright/test";

const entryIndex = (page: import("@playwright/test").Page) =>
  page.evaluate(
    () =>
      (globalThis as unknown as { navigation: { currentEntry: { index: number } } }).navigation
        .currentEntry.index,
  );

test("back button opened from outside goes to the page above", async ({ page }) => {
  await page.goto("/characters/infp");
  const back = page.getByRole("link", { name: "กลับไปหน้าเพื่อนทั้งหมด" });
  await expect(back).toHaveAttribute("href", "/characters");
  await back.click();
  await expect(page).toHaveURL(/\/characters$/);
});

test("back button after a page of the site goes back there, keeping the scroll", async ({
  page,
}) => {
  await page.goto("/houses/clover");
  const mate = page.locator('main a[href="/characters/infp"]').first();
  await mate.scrollIntoViewIfNeeded();
  const scrolled = await page.evaluate(() => Math.round(window.scrollY));
  expect(scrolled).toBeGreaterThan(0);
  await mate.click();
  await expect(page).toHaveURL(/\/characters\/infp$/);
  expect(await entryIndex(page)).toBe(1);

  await page.getByRole("link", { name: "ย้อนกลับ" }).click();
  await expect(page).toHaveURL(/\/houses\/clover$/);
  // A real step back in history, not a new entry on top.
  expect(await entryIndex(page)).toBe(0);
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(scrolled);
});
