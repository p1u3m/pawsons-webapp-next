import { test, expect } from "@playwright/test";

test("fonts: the site font really loads", async ({ page }) => {
  await page.goto("/");
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return document.fonts.check('16px "FC Mittraphap Rounded"');
  });
  expect(loaded).toBe(true);
  await expect(page.locator("body")).toHaveCSS("font-family", /FC Mittraphap Rounded/);
});

test("desktop shows the navbar, phones show the bottom nav, never both", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Main Navigation" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Mobile Bottom Navigation" })).toBeHidden();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("navigation", { name: "Main Navigation" })).toBeHidden();
  await expect(page.getByRole("navigation", { name: "Mobile Bottom Navigation" })).toBeVisible();
});

test("no sideways scroll at 360px on the home page", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of ["/"]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("skip link is first in the tab order and jumps to the content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "ข้ามไปเนื้อหา" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  expect(page.url()).toContain("#main");
});

test("links to pages that do not exist yet land on a working not-found page", async ({ page }) => {
  await page.goto("/room");
  await expect(page.getByRole("heading", { name: "ดูเหมือนเราจะหลงทางนิดหน่อย" })).toBeVisible();
  await page.getByRole("link", { name: "กลับหน้าแรก" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "เพื่อนของคุณกำลังรออยู่" }),
  ).toBeVisible();
});

test("touch targets are at least 44px tall", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // The home page is one screen with no footer; any other page has it.
  await page.goto("/characters");
  const logo = await page.getByRole("contentinfo").getByRole("link").boundingBox();
  expect(logo?.height, "footer logo").toBeGreaterThanOrEqual(44);
});

test("button labels stay on one line at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of ["/"]) {
    await page.goto(path);
    const buttons = page.locator("main a").filter({ hasText: /เริ่มทำควิซ/ });
    // count() does not wait: let the page stream past its loading skeleton first.
    await expect(buttons.first()).toBeVisible();
    const count = await buttons.count();
    expect(count, path).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const box = await buttons.nth(i).boundingBox();
      // One line of text in the 56px lift button is 56px; two lines would be taller.
      expect(box?.height, `${path} button ${i}`).toBeLessThanOrEqual(60);
    }
  }
});
