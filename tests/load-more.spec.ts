import { test, expect } from "@playwright/test";

const shop = (page: import("@playwright/test").Page) => page.getByTestId("load-more-shop");

test("a long shop list shows 12, adds 12 per press, and ends with no button", async ({ page }) => {
  await page.goto("/design");
  const cards = shop(page).locator("ul a[href^='/shop/']");
  const note = shop(page).getByTestId("load-more-count");
  await expect(cards).toHaveCount(12);
  await expect(note).toHaveText("แสดง 12 จาก 30 รายการ");
  await shop(page).getByRole("button", { name: "ดูเพิ่ม" }).click();
  await expect(cards).toHaveCount(24);
  await expect(note).toHaveText("แสดง 24 จาก 30 รายการ");
  await shop(page).getByRole("button", { name: "ดูเพิ่ม" }).click();
  await expect(cards).toHaveCount(30);
  await expect(note).toHaveText("แสดง 30 จาก 30 รายการ");
  await expect(shop(page).getByRole("button", { name: "ดูเพิ่ม" })).toHaveCount(0);
});

test("after ดูเพิ่ม, keyboard focus lands on the first new item, even when the button then disappears", async ({
  page,
}) => {
  await page.goto("/design");
  const cards = shop(page).locator("ul a[href^='/shop/']");
  await shop(page).getByRole("button", { name: "ดูเพิ่ม" }).click();
  await expect(cards.nth(12)).toBeFocused();
  await shop(page).getByRole("button", { name: "ดูเพิ่ม" }).focus();
  await page.keyboard.press("Enter");
  await expect(cards.nth(24)).toBeFocused();
});

test("changing the filter returns a long list to its first page", async ({ page }) => {
  await page.goto("/design");
  const cards = shop(page).locator("ul a[href^='/shop/']");
  await shop(page).getByRole("button", { name: "ดูเพิ่ม" }).click();
  await expect(cards).toHaveCount(24);
  await shop(page).getByRole("button", { name: "โปสการ์ด" }).click();
  // 18 postcards: one page of 12, with the rest behind the button.
  await expect(cards).toHaveCount(12);
  await expect(shop(page).getByTestId("load-more-count")).toHaveText("แสดง 12 จาก 18 รายการ");
  await shop(page).getByRole("button", { name: "ทั้งหมด", exact: true }).click();
  await expect(cards).toHaveCount(12);
  await expect(shop(page).getByTestId("load-more-count")).toHaveText("แสดง 12 จาก 30 รายการ");
});

test("exactly 12 items show no counter and no button; 13 or more do", async ({ page }) => {
  await page.goto("/design");
  const cards = shop(page).locator("ul a[href^='/shop/']");
  await shop(page).getByRole("button", { name: "สติ๊กเกอร์" }).click();
  await expect(cards).toHaveCount(12);
  await expect(shop(page).getByTestId("load-more-count")).toHaveCount(0);
  await expect(shop(page).getByRole("button", { name: "ดูเพิ่ม" })).toHaveCount(0);
  await shop(page).getByRole("button", { name: "โปสการ์ด" }).click();
  await expect(shop(page).getByRole("button", { name: "ดูเพิ่ม" })).toBeVisible();
});

test("the contents list pages the same way and its filters reset it", async ({ page }) => {
  await page.goto("/design");
  const box = page.getByTestId("load-more-contents");
  const cards = box.locator("ul a[href^='/contents/']");
  await expect(cards).toHaveCount(12);
  await expect(box.getByTestId("load-more-count")).toHaveText("แสดง 12 จาก 30 เรื่อง");
  await box.getByRole("button", { name: "ดูเพิ่ม" }).click();
  await expect(cards).toHaveCount(24);
  await box.getByRole("button", { name: "คำคม" }).click();
  await expect(cards).toHaveCount(12);
  await expect(box.getByTestId("load-more-count")).toHaveText("แสดง 12 จาก 15 เรื่อง");
});

test("no sideways scroll on the long lists at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/design");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
