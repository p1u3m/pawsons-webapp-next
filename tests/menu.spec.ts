import { test, expect, type Page } from "@playwright/test";

async function openMenu(page: Page) {
  await page.goto("/contents");
  await page.getByRole("button", { name: "เปิดเมนู" }).click();
}

test("the menu holds the member's places, bookmarks and the shop, with no admin or sample", async ({
  page,
}) => {
  await openMenu(page);
  await expect(page.getByRole("link", { name: /บุ๊กมาร์ก/ })).toHaveAttribute("href", "/bookmarks");
  await expect(page.getByRole("link", { name: /^ร้านค้า/ }).last()).toHaveAttribute(
    "href",
    "/shop",
  );
  await expect(page.getByRole("link", { name: /ดูผลตัวอย่าง/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /จัดการเว็บ/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /แชร์เพื่อนของคุณ/ })).toHaveCount(0);
});

test("after the quiz the menu offers the share card", async ({ page }) => {
  await page.addInitScript(() =>
    window.localStorage.setItem(
      "pawsons:quiz-result",
      JSON.stringify({ type: "INFP", at: Date.now() }),
    ),
  );
  await openMenu(page);
  await expect(page.getByRole("link", { name: /แชร์เพื่อนของคุณ/ })).toHaveAttribute(
    "href",
    "/share/infp",
  );
});
