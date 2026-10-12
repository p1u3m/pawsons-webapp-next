import { test, expect, type Page } from "@playwright/test";

const TOTAL = 7;

async function startQuiz(page: Page) {
  await page.goto("/quiz");
  await page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" }).click();
}

/** Pick option `choice` for the question on screen and move on. */
async function answer(page: Page, i: number, choice: number) {
  await page.getByRole("radio").nth(choice).check();
  const last = i === TOTAL - 1;
  await page.getByRole("button", { name: last ? "ดูเพื่อนของคุณ" : "ข้อต่อไป" }).click();
}

test("start screen, then the first question blocks until answered", async ({ page }) => {
  await startQuiz(page);
  await expect(page.getByRole("button", { name: "ข้อต่อไป" })).toBeDisabled();
  await expect(page.getByText(`คำถามที่ 1 / ${TOTAL}`)).toBeVisible();
  await page.getByRole("radio").nth(0).check();
  await expect(page.getByRole("button", { name: "ข้อต่อไป" })).toBeEnabled();
});

test("going back keeps the earlier answer and the question heading takes focus", async ({
  page,
}) => {
  await startQuiz(page);
  await answer(page, 0, 1);
  await expect(page.getByText(`คำถามที่ 2 / ${TOTAL}`)).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await page.getByRole("button", { name: "ย้อนกลับ" }).click();
  await expect(page.getByRole("radio").nth(1)).toBeChecked();
  await page.getByRole("button", { name: "ข้อต่อไป" }).click();
  await expect(page.getByText(`คำถามที่ 2 / ${TOTAL}`)).toBeVisible();
});

test("back from the first question returns to the start screen", async ({ page }) => {
  await startQuiz(page);
  await page.getByRole("button", { name: "ย้อนกลับ" }).click();
  await expect(page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" })).toBeVisible();
});

test("the last question says what comes next, and only the last one does", async ({ page }) => {
  await startQuiz(page);
  for (let i = 0; i < TOTAL - 1; i++) await answer(page, i, 0);
  await expect(page.getByText(`คำถามที่ ${TOTAL} / ${TOTAL}`)).toBeVisible();
  await expect(page.getByRole("button", { name: "ข้อต่อไป" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "ดูเพื่อนของคุณ" })).toBeDisabled();
});

test("all second options lead to Kumo (INFP)", async ({ page }) => {
  await startQuiz(page);
  for (let i = 0; i < TOTAL; i++) await answer(page, i, 1);
  await expect(page).toHaveURL(/\/results\/infp$/);
  await expect(page.getByRole("heading", { name: "You feel like Kumo." })).toBeVisible();
});

test("all first options lead to ESTJ", async ({ page }) => {
  await startQuiz(page);
  for (let i = 0; i < TOTAL; i++) await answer(page, i, 0);
  await expect(page).toHaveURL(/\/results\/estj$/);
});

test("the progress bar fills as questions are answered", async ({ page }) => {
  await startQuiz(page);
  const bar = page.getByRole("progressbar", { name: "ความคืบหน้าคำถาม" });
  await expect(bar).toHaveAttribute("aria-valuenow", "1");
  await expect(bar).toHaveAttribute("aria-valuemax", String(TOTAL));
  await answer(page, 0, 0);
  await expect(bar).toHaveAttribute("aria-valuenow", "2");
});

test("leaving the quiz and coming back keeps the place and the answers", async ({ page }) => {
  await startQuiz(page);
  await answer(page, 0, 1);
  await answer(page, 1, 0);
  await expect(page.getByText(`คำถามที่ 3 / ${TOTAL}`)).toBeVisible();
  await page.goto("/");
  await page.goBack();
  await expect(page.getByText(`คำถามที่ 3 / ${TOTAL}`)).toBeVisible();
  await page.getByRole("button", { name: "ย้อนกลับ" }).click();
  await expect(page.getByRole("radio").nth(0)).toBeChecked();
});

test("starting again from the start screen clears old answers", async ({ page }) => {
  await startQuiz(page);
  await answer(page, 0, 1);
  await page.goto("/");
  await page.goto("/quiz");
  await expect(page.getByText(`คำถามที่ 2 / ${TOTAL}`)).toBeVisible();
  await page.getByRole("button", { name: "ย้อนกลับ" }).click();
  await page.getByRole("button", { name: "ย้อนกลับ" }).click();
  await page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" }).click();
  await expect(page.getByRole("radio").nth(1)).not.toBeChecked();
});
