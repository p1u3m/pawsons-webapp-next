import { test, expect } from "@playwright/test";

test("/houses shows four houses with their four members", async ({ page }) => {
  await page.goto("/houses");
  await expect(page.getByRole("heading", { level: 1, name: "บ้านไหนที่เป็นคุณ" })).toBeVisible();
  const sections = page.locator("main section[id]");
  await expect(sections).toHaveCount(4);
  for (const section of await sections.all()) {
    await expect(section.locator('a[href^="/characters/"]')).toHaveCount(4);
  }
  await expect(page.locator(".pattern-tile")).toHaveCount(0);
});

test("the house picker jumps to its section", async ({ page }) => {
  await page.goto("/houses");
  await page.getByRole("navigation", { name: "เลือกบ้าน" }).getByRole("link", { name: /Dandelion/ }).click();
  await expect(page).toHaveURL(/#dandelion$/);
});

test("house profile: name, members, one pattern tile, link to the quiz", async ({ page }) => {
  await page.goto("/houses/clover");
  await expect(page.getByRole("heading", { level: 1, name: "Clover House" })).toBeVisible();
  await expect(page.locator(".pattern-tile")).toHaveCount(1);
  await expect(page.getByRole("region", { name: /สมาชิกบ้าน Clover/ }).locator('a[href^="/characters/"]')).toHaveCount(4);
  await expect(page.getByRole("link", { name: "ค้นหาเพื่อนของคุณ" })).toHaveAttribute("href", "/quiz");
});

test("every house profile renders", async ({ page }) => {
  for (const id of ["lavender", "clover", "forget-me-not", "dandelion"]) {
    const response = await page.goto(`/houses/${id}`);
    expect(response?.status(), id).toBe(200);
    await expect(page.getByRole("heading", { level: 1 }), id).toContainText("House");
  }
});

test("an unknown house lands on the not-found page", async ({ page }) => {
  const response = await page.goto("/houses/zzz");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "ดูเหมือนเราจะหลงทางนิดหน่อย" })).toBeVisible();
});
