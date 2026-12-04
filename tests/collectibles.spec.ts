import { test, expect, type Page } from "@playwright/test";
import { loadSupabaseEnv } from "./helpers/env";
import { adminClient } from "./helpers/admin";
import { createTestUser, deleteTestUser, signInBrowser, type TestUser } from "./helpers/test-user";

const { url, key } = loadSupabaseEnv();

const book = (page: Page) => page.getByRole("region", { name: /สมุดของ/ });

let user: TestUser | null = null;

test.beforeEach(async ({ context }, info) => {
  user = null;
  if (!info.title.startsWith("a member")) return;
  test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");
  test.skip(!adminClient(), "needs SUPABASE_SERVICE_ROLE_KEY to make a test user");
  user = await createTestUser();
  await signInBrowser(context, user);
});

test.afterEach(async () => {
  if (user) await deleteTestUser(user);
});

test("a visitor sees the sign-in card on a book, and the page never calls the database functions", async ({
  page,
}) => {
  const rpc: string[] = [];
  page.on("request", (req) => {
    if (req.url().includes("/rpc/")) rpc.push(req.url());
  });
  const response = await page.goto("/collectibles/infp");
  expect(response?.status()).toBe(200);
  const signIn = page.locator("main").getByRole("link", { name: "เข้าสู่ระบบ" });
  await expect(signIn).toBeVisible();
  await expect(signIn).toHaveAttribute("href", /next=%2Fcollectibles%2Finfp/);
  await expect(page.getByRole("button", { name: /ยังไม่ได้/ })).toHaveCount(0);
  await page.waitForLoadState("networkidle");
  expect(rpc).toEqual([]);
});

test("a member sees all 12 slots of a book, the welcome gift earned, and a slot's details", async ({
  page,
}) => {
  await page.goto("/collectibles/infp");
  const slots = book(page).getByRole("button");
  await expect(slots).toHaveCount(12);
  await expect(book(page).getByRole("button", { name: /ได้แล้ว/ })).toHaveCount(1);
  await expect(book(page).getByRole("button", { name: /เร็ว ๆ นี้/ })).toHaveCount(3);
  await expect(book(page).getByText("1/12")).toBeVisible();
  // Every slot is named, and the next steps lead to the stories.
  await expect(book(page).getByRole("button", { name: "ของขวัญต้อนรับ ได้แล้ว" })).toBeVisible();
  const next = page.getByRole("region", { name: "เก็บต่อได้เลย" });
  // A new member has not taken the quiz: the quiz gift first, then the first stories.
  await expect(next.getByRole("link")).toHaveCount(3);
  await expect(next.getByRole("link", { name: "ทำควิซ" })).toHaveAttribute("href", "/quiz");
  await expect(next.getByRole("link", { name: "ไปอ่าน" })).toHaveCount(2);
  await expect(
    page.getByRole("navigation", { name: "สมุดเล่มอื่น" }).getByRole("link"),
  ).toHaveCount(2);

  await slots.nth(1).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("อ่านเรื่องของ");
  await expect(dialog.getByRole("link", { name: /ไปอ่านเรื่องของ/ })).toHaveAttribute(
    "href",
    "/characters/infp",
  );
  await dialog.getByRole("button", { name: "ปิด" }).click();
  await expect(dialog).toBeHidden();
});

test("a member sees the whole collection with the 16 welcome gifts", async ({ page }) => {
  await page.goto("/collectibles");
  const main = page.locator("main");
  await expect(main.getByText("192", { exact: false }).first()).toBeVisible();
  await expect(main.getByRole("progressbar", { name: "ของสะสมทั้งหมด" })).toHaveAttribute(
    "aria-valuenow",
    "16",
  );
  // Four houses of four books.
  for (const house of ["Lavender", "Clover", "Forget-me-not", "Dandelion"]) {
    const books = main.getByRole("region", { name: `บ้าน ${house}` });
    await expect(books.locator("a[href^='/collectibles/']")).toHaveCount(4);
    await expect(books.getByText("4/48")).toBeVisible();
  }
  // The welcome gift is the newest, and the first stories are the next steps.
  await expect(main.getByText("ของขวัญต้อนรับ").first()).toBeVisible();
  await expect(main.getByRole("heading", { name: "เริ่มเก็บจากตรงนี้" })).toBeVisible();
});

test("an unknown book is a real 404", async ({ request }) => {
  test.skip(!process.env.PW_PROD, "the dev server streams 200; run with PW_PROD=1 on next start");
  const response = await request.get("/collectibles/zzzz");
  expect(response.status()).toBe(404);
});
