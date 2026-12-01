import { test, expect } from "@playwright/test";

test("fonts: the site font really loads", async ({ page }) => {
  await page.goto("/design");
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return document.fonts.check('16px "FC Mittraphap Rounded"');
  });
  expect(loaded).toBe(true);
  await expect(page.locator("body")).toHaveCSS("font-family", /FC Mittraphap Rounded/);
});

test("the one primary button is a pill in the section colour with white text", async ({ page }) => {
  await page.goto("/design");
  const button = page.getByTestId("primary-button");
  await expect(button).toHaveCSS("background-color", "rgb(74, 59, 42)");
  await expect(button).toHaveCSS("color", "rgb(255, 255, 255)");
  // Tailwind v4 `rounded-full` is calc(infinity * 1px), which Chromium reports
  // as a huge number, so check what makes it a pill: radius is at least half the height.
  const { radius, height } = await button.evaluate((el) => ({
    radius: parseFloat(getComputedStyle(el).borderTopLeftRadius),
    height: el.getBoundingClientRect().height,
  }));
  expect(radius).toBeGreaterThanOrEqual(height / 2);
});

test("pattern tile paints the house pattern", async ({ page }) => {
  await page.goto("/design");
  const tile = page.getByTestId("pattern-tile");
  await expect(tile).toHaveCSS("background-image", /house-clover\.svg/);
  await expect(tile).toHaveCSS("border-radius", "28px");
});

test("desktop shows the navbar, phones show the bottom nav, never both", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/design");
  await expect(page.getByRole("navigation", { name: "Main Navigation" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Mobile Bottom Navigation" })).toBeHidden();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("navigation", { name: "Main Navigation" })).toBeHidden();
  await expect(page.getByRole("navigation", { name: "Mobile Bottom Navigation" })).toBeVisible();
});

test("no sideways scroll at 360px on the home and design pages", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of ["/", "/design"]) {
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

test("keyboard focus is visible on the primary button", async ({ page }) => {
  await page.goto("/design");
  // A key press first, so the browser treats the focus as keyboard focus
  // (otherwise whether a scripted focus() shows the ring is not guaranteed).
  await page.keyboard.press("Shift");
  // Now and then the first focus() call does not take (the cause is outside
  // this app's CSS), so retry the focus until the button really has it.
  await expect(async () => {
    await page.getByTestId("primary-button").focus();
    await expect(page.getByTestId("primary-button")).toBeFocused({ timeout: 500 });
  }).toPass();
  await expect(page.getByTestId("primary-button")).toHaveCSS("outline-style", "solid");
});

test("reduced motion: no transitions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/design");
  await expect(page.getByTestId("primary-button")).toHaveCSS("transition-duration", "0s");
});

test("links to pages that do not exist yet land on a working not-found page", async ({ page }) => {
  await page.goto("/room");
  await expect(page.getByRole("heading", { name: "ดูเหมือนเราจะหลงทางนิดหน่อย" })).toBeVisible();
  await page.getByRole("link", { name: "กลับหน้าแรก" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: /คุณคือตัวละคร/ })).toBeVisible();
});

test("loading skeleton announces itself to screen readers", async ({ page }) => {
  await page.goto("/design");
  await expect(
    page.getByTestId("loading-demo").getByRole("status", { name: "กำลังโหลด" }),
  ).toBeVisible();
});

test("touch targets are at least 44px tall", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/design");
  for (const name of ["Chip link"]) {
    const box = await page.getByRole("link", { name }).boundingBox();
    expect(box?.height, name).toBeGreaterThanOrEqual(44);
  }
  const logo = await page.getByRole("contentinfo").getByRole("link").boundingBox();
  expect(logo?.height, "footer logo").toBeGreaterThanOrEqual(44);
});

test("button labels stay on one line at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of ["/", "/design"]) {
    await page.goto(path);
    const buttons = page
      .locator("main a")
      .filter({ hasText: /Primary|Secondary|Action|เริ่มทำควิซ/ });
    // count() does not wait: let the page stream past its loading skeleton first.
    await expect(buttons.first()).toBeVisible();
    const count = await buttons.count();
    expect(count, path).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const box = await buttons.nth(i).boundingBox();
      // One line of 16px text in a 48px pill is 48px; two lines would be taller.
      expect(box?.height, `${path} button ${i}`).toBeLessThanOrEqual(52);
    }
  }
});

test("only one h1 on the design page", async ({ page }) => {
  await page.goto("/design");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
});
