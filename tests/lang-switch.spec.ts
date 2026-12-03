import { test, expect } from "@playwright/test";

const switchOf = (page: import("@playwright/test").Page) =>
  page.getByRole("group", { name: "ภาษา" });

for (const path of ["/", "/shop", "/contents", "/account"]) {
  test(`the language switch floats on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(switchOf(page)).toBeVisible();
    await expect(switchOf(page)).toHaveCount(1);
  });
}

for (const path of ["/shop/cart", "/shop/orders"]) {
  test(`paying and orders keep their language: no switch on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(switchOf(page)).toHaveCount(0);
  });
}
