import { test, expect, type Page } from "@playwright/test";

async function startQuiz(page: Page) {
  await page.goto("/quiz");
  await page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" }).click();
  await page.getByRole("button", { name: "เริ่มออกเดินทาง" }).click();
}

/** Answer question `i` with option `choice` and move on, passing story scenes. */
async function answer(page: Page, i: number, choice: number) {
  await page.getByRole("radio").nth(choice).check();
  await page.getByRole("button", { name: "ข้อต่อไป" }).click();
  if (i === 3) await page.getByRole("button", { name: "เดินต่อ" }).click();
  if (i === 7) await page.getByRole("button", { name: "ตามรอยเท้าไป" }).click();
}

test("start screen, then scene, then the first question blocks until answered", async ({ page }) => {
  await startQuiz(page);
  await expect(page.getByRole("button", { name: "ข้อต่อไป" })).toBeDisabled();
  await expect(page.getByText("คำถามที่ 1 / 12")).toBeVisible();
  await page.getByRole("radio").nth(0).check();
  await expect(page.getByRole("button", { name: "ข้อต่อไป" })).toBeEnabled();
});

test("going back keeps the earlier answer and the question heading takes focus", async ({ page }) => {
  await startQuiz(page);
  await answer(page, 0, 1);
  await expect(page.getByText("คำถามที่ 2 / 12")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await page.getByRole("button", { name: "ย้อนกลับ" }).click();
  await expect(page.getByRole("radio").nth(1)).toBeChecked();
  await page.getByRole("button", { name: "ข้อต่อไป" }).click();
  await expect(page.getByText("คำถามที่ 2 / 12")).toBeVisible();
});

test("back from the first scene returns to the start screen", async ({ page }) => {
  await page.goto("/quiz");
  await page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" }).click();
  await expect(page.getByRole("button", { name: "เริ่มออกเดินทาง" })).toBeVisible();
  await page.getByRole("button", { name: "ย้อนกลับ" }).click();
  await expect(page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" })).toBeVisible();
});

test("the vibe question needs a word before it continues", async ({ page }) => {
  await startQuiz(page);
  for (let i = 0; i < 12; i++) await answer(page, i, 1);
  await expect(page.getByRole("button", { name: "ข้อต่อไป" })).toBeDisabled();
  await page.getByRole("button", { name: "สบาย" }).click();
  await expect(page.getByRole("button", { name: "สบาย" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "ข้อต่อไป" })).toBeEnabled();
});

test("all second options lead to Kumo (INFP) with the chosen word", async ({ page }) => {
  await startQuiz(page);
  for (let i = 0; i < 12; i++) await answer(page, i, 1);
  await page.getByRole("button", { name: "สบาย" }).click();
  await page.getByRole("button", { name: "ข้อต่อไป" }).click();
  await page.getByRole("button", { name: "พบเพื่อนของคุณ" }).click();
  await expect(page).toHaveURL(/\/results\/infp\?vibe=/);
  await expect(page.getByRole("heading", { name: "You feel like Kumo." })).toBeVisible();
});

test("all first options lead to ESTJ", async ({ page }) => {
  await startQuiz(page);
  for (let i = 0; i < 12; i++) await answer(page, i, 0);
  await page.getByRole("button", { name: "อบอุ่น" }).click();
  await page.getByRole("button", { name: "ข้อต่อไป" }).click();
  await page.getByRole("button", { name: "พบเพื่อนของคุณ" }).click();
  await expect(page).toHaveURL(/\/results\/estj\?vibe=/);
});

test("the progress bar fills as questions are answered", async ({ page }) => {
  await startQuiz(page);
  const bar = page.getByRole("progressbar", { name: "ความคืบหน้าคำถาม" });
  await expect(bar).toHaveAttribute("aria-valuenow", "1");
  await answer(page, 0, 0);
  await expect(bar).toHaveAttribute("aria-valuenow", "2");
});

test("leaving the quiz and coming back keeps the place and the answers", async ({ page }) => {
  await startQuiz(page);
  await answer(page, 0, 1);
  await answer(page, 1, 0);
  await expect(page.getByText("คำถามที่ 3 / 12")).toBeVisible();
  await page.goto("/");
  await page.goBack();
  await expect(page.getByText("คำถามที่ 3 / 12")).toBeVisible();
  await page.getByRole("button", { name: "ย้อนกลับ" }).click();
  await expect(page.getByRole("radio").nth(0)).toBeChecked();
});

test("starting again from the start screen clears old answers", async ({ page }) => {
  await startQuiz(page);
  await answer(page, 0, 1);
  await page.goto("/");
  await page.goto("/quiz");
  await expect(page.getByText("คำถามที่ 2 / 12")).toBeVisible();
  await page.getByRole("button", { name: "ย้อนกลับ" }).click();
  await page.getByRole("button", { name: "ย้อนกลับ" }).click();
  await page.getByRole("button", { name: "ย้อนกลับ" }).click();
  await page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" }).click();
  await page.getByRole("button", { name: "เริ่มออกเดินทาง" }).click();
  await expect(page.getByRole("radio").nth(1)).not.toBeChecked();
});
