import { test, expect, type Page } from "@playwright/test";
import { adminClient } from "./helpers/admin";
import { loadSupabaseEnv } from "./helpers/env";
import { createTestUser, deleteTestUser, signInBrowser, type TestUser } from "./helpers/test-user";

const { url, key } = loadSupabaseEnv();

/** The newest post's page, and its like count as the database has it. */
async function firstPost(page: Page) {
  await page.goto("/contents");
  const href = (await page.locator("main ul a[href^='/contents/']").first().getAttribute("href"))!;
  return { href, id: Number(href.split("/").pop()) };
}

async function likeCount(id: number) {
  const { data } = await adminClient()!.from("contents").select("like_count").eq("id", id).single();
  return data!.like_count;
}

test("a visitor sees the like count, bookmark and share on a post", async ({ page }) => {
  test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");
  const { href } = await firstPost(page);
  await page.goto(href);
  await expect(page.getByRole("button", { name: /^ถูกใจ \d+ คน$/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "บันทึก" })).toBeVisible();
  await expect(page.getByRole("button", { name: "แชร์" })).toBeVisible();
});

test("a visitor on the bookmarks page is asked to sign in, then comes back to it", async ({
  page,
}) => {
  await page.goto("/bookmarks");
  await expect(page.getByRole("heading", { level: 1, name: "บุ๊กมาร์ก" })).toBeVisible();
  await expect(page.getByRole("link", { name: "เข้าสู่ระบบด้วย Google" })).toHaveAttribute(
    "href",
    "/auth/google?next=%2Fbookmarks",
  );
});

test("the old saved address leads to the bookmarks", async ({ page }) => {
  await page.goto("/account/saved");
  await expect(page).toHaveURL(/\/bookmarks$/);
});

test.describe("a member", () => {
  test.skip(
    !url || !key || !adminClient(),
    "needs .env.local with the Supabase keys and the service role key",
  );
  let member: TestUser | null = null;
  test.beforeAll(async () => {
    member = await createTestUser();
  });
  test.afterAll(async () => {
    // Deleting the member takes the like back, so the real count is left as it was.
    if (member) await deleteTestUser(member);
  });

  test("likes and unlikes a post; everyone's count follows", async ({ page, context, baseURL }) => {
    await signInBrowser(context, member!, baseURL);
    const { href, id } = await firstPost(page);
    const before = await likeCount(id);
    await page.goto(href);
    const heart = page.getByRole("button", { name: /^ถูกใจ \d+ คน$/ });
    await expect(heart).toHaveAttribute("aria-pressed", "false");
    await expect(heart).toBeEnabled();

    await heart.click();
    await expect(heart).toHaveAttribute("aria-pressed", "true");
    await expect(heart).toHaveAccessibleName(`ถูกใจ ${before + 1} คน`);
    await expect.poll(() => likeCount(id)).toBe(before + 1);

    // Still liked after a reload.
    await page.reload();
    await expect(heart).toHaveAttribute("aria-pressed", "true");

    await heart.click();
    await expect(heart).toHaveAttribute("aria-pressed", "false");
    await expect.poll(() => likeCount(id)).toBe(before);
  });

  test("bookmarks a post and finds it on the saved page", async ({ page, context, baseURL }) => {
    await signInBrowser(context, member!, baseURL);
    const { href } = await firstPost(page);
    await page.goto(href);
    const save = page.getByRole("button", { name: /^บันทึก/ });
    await expect(save).toBeEnabled();
    await save.click();
    await expect(page.getByRole("button", { name: "บันทึกแล้ว" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // The menu leads to the bookmarks.
    await page.getByRole("button", { name: "เปิดเมนูของฉัน" }).click();
    await page.getByRole("link", { name: /บุ๊กมาร์ก/ }).click();
    await expect(page).toHaveURL(/\/bookmarks$/);
    await expect(page.getByRole("heading", { level: 1, name: "บุ๊กมาร์ก" })).toBeVisible();
    await expect(page.locator(`main a[href="${href}"]`)).toHaveCount(1);

    await page.goto(href);
    await page.getByRole("button", { name: "บันทึกแล้ว" }).click();
    await expect(page.getByRole("button", { name: "บันทึก" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await page.goto("/bookmarks");
    await expect(page.getByText(/ยังไม่มีบุ๊กมาร์ก/)).toBeVisible();
  });
});
