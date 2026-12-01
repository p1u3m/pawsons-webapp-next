import { test, expect } from "@playwright/test";

// The page answers 404 on production (VERCEL_ENV=production); locally it opens.
test("the UI kit page opens locally", async ({ page }) => {
  const response = await page.goto("/dev/kit");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: "UI kit" })).toBeVisible();
});
