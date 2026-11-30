import { test, expect, type Page } from "@playwright/test";
import { loadSupabaseEnv } from "./helpers/env";
import { adminClient } from "./helpers/admin";
import {
  createTestUser,
  deleteTestUser,
  signInBrowser,
  signedInClient,
  type TestUser,
} from "./helpers/test-user";

const { url, key } = loadSupabaseEnv();
test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

const TOTAL = 7;

async function takeQuiz(page: Page) {
  await page.goto("/quiz");
  await page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" }).click();
  for (let i = 0; i < TOTAL; i++) {
    await page.getByRole("radio").nth(1).check();
    const last = i === TOTAL - 1;
    await page.getByRole("button", { name: last ? "ดูเพื่อนของคุณ" : "ข้อต่อไป" }).click();
  }
}

let user: TestUser | null = null;

test.beforeEach(async ({ context }, info) => {
  user = null;
  if (info.title.startsWith("a visitor")) return;
  test.skip(!adminClient(), "needs SUPABASE_SERVICE_ROLE_KEY to make a test user");
  user = await createTestUser();
  await signInBrowser(context, user);
});

test.afterEach(async () => {
  if (user) await deleteTestUser(user);
});

test("a member who finishes the quiz sees the new item toast on the result page", async ({
  page,
}) => {
  await takeQuiz(page);
  await expect(page).toHaveURL(/\/results\/[a-z]{4}$/);
  const toast = page.getByRole("status").filter({ hasText: "ได้ของใหม่" });
  await expect(toast.getByText("ได้ของใหม่")).toBeVisible();
  await expect(toast.getByRole("link", { name: "ดูสมุด" })).toHaveAttribute(
    "href",
    /^\/collectibles\/[a-z]{4}$/,
  );
  await toast.getByRole("button", { name: "ปิด" }).click();
  await expect(toast).toHaveCount(0);
});

test("a member who reads a post for a while earns the first read item", async ({ page }) => {
  await page.goto("/contents");
  const first = page.locator("main ul a[href^='/contents/']").first();
  const href = (await first.getAttribute("href"))!;
  const id = Number(href.split("/").pop());
  await first.click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.getByRole("status").getByText("ได้ของใหม่")).toBeVisible({
    timeout: 15_000,
  });

  const { client } = await signedInClient(user!);
  const post = await client.from("contents").select("character_type").eq("id", id).single();
  const type = post.data!.character_type.toLowerCase();
  const sync = await client.rpc("collect_sync");
  const row = (sync.data ?? []).find(
    (r: { collectible_id: string; earned_at: string | null }) => r.collectible_id === `${type}-02`,
  );
  expect(row?.earned_at).toBeTruthy();
});

test("a visitor who is not signed in finishes the quiz without any record call", async ({
  page,
}) => {
  const calls: string[] = [];
  page.on("request", (req) => {
    if (req.url().includes("/rest/v1/rpc/collect_record")) calls.push(req.url());
  });
  await takeQuiz(page);
  await expect(page).toHaveURL(/\/results\/[a-z]{4}$/);
  expect(calls).toEqual([]);
});

test("a failing record call never stops the quiz", async ({ page }) => {
  await page.route("**/rpc/collect_record", (route) => route.fulfill({ status: 500 }));
  await takeQuiz(page);
  await expect(page).toHaveURL(/\/results\/[a-z]{4}$/);
  await expect(page.getByRole("status").getByText("ได้ของใหม่")).toHaveCount(0);
});
