import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import { adminClient } from "./helpers/admin";
import { useAdminAndMember } from "./helpers/test-admin";
import { signInBrowser } from "./helpers/test-user";

const users = useAdminAndMember();
const tag = randomUUID().slice(0, 6);
const title = `[e2e] โพสต์ทดสอบ ${tag}`;

test.afterAll(async () => {
  await adminClient()?.from("contents").delete().like("title", `[e2e]%${tag}%`);
});

test("an admin writes, edits and deletes a post", async ({ page, context }) => {
  await signInBrowser(context, users.admin!);
  await page.goto("/admin/contents");
  await page.getByRole("link", { name: "เขียนโพสต์" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "เขียนโพสต์" })).toBeVisible();

  await page.getByLabel("หมวด").selectOption("situation");
  // The situation menu's hint also says "ตัวละคร", so match the label that starts with it.
  await page.getByLabel(/^ตัวละคร/).selectOption("ENFP");
  await page.getByLabel("ภาษา").selectOption("th");
  await page.getByLabel("หัวเรื่อง").fill(title);
  await page.getByLabel("บรรทัดที่ 1").fill("บรรทัดแรก");
  await page.getByRole("button", { name: "บันทึก" }).click();

  await expect(page).toHaveURL(/\/admin\/contents\/\d+\?saved=1$/);
  const id = Number(new URL(page.url()).pathname.split("/").pop());
  await expect(page.getByRole("status").filter({ hasText: "บันทึกแล้ว" })).toBeVisible();

  await page.goto(`/contents/${id}`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(title);

  await page.goto(`/admin/contents/${id}`);
  // Type only once the form has hydrated, or the first keys can land before React takes over.
  await page.waitForLoadState("networkidle");
  await page.getByLabel("หัวเรื่อง").fill(`${title} แก้แล้ว`);
  await page.getByRole("button", { name: "บันทึก" }).click();
  await expect
    .poll(async () => {
      const { data } = await adminClient()!.from("contents").select("title").eq("id", id).single();
      return data?.title;
    })
    .toBe(`${title} แก้แล้ว`);

  await page.getByRole("button", { name: "ลบโพสต์" }).click();
  await page.getByRole("button", { name: "ยืนยันลบ" }).click();
  await expect(page).toHaveURL(/\/admin\/contents(\?deleted=1)?$/);
  const { count } = await adminClient()!
    .from("contents")
    .select("id", { count: "exact", head: true })
    .eq("id", id);
  expect(count).toBe(0);
});

test("the post list searches titles and filters posts without a picture", async ({
  page,
  context,
}) => {
  const { data } = await adminClient()!
    .from("contents")
    .insert({
      category: "quote",
      character_type: "INTJ",
      title: `[e2e] คำคม ${tag}`,
      language: "en",
    })
    .select("id")
    .single();
  await signInBrowser(context, users.admin!);
  await page.goto(`/admin/contents?picture=none&q=${encodeURIComponent(tag)}`);
  await expect(page.getByRole("link", { name: `[e2e] คำคม ${tag}` })).toBeVisible();
  await page.goto(`/admin/contents/${data!.id}`);
  await expect(page.getByLabel("หัวเรื่อง")).toHaveValue(`[e2e] คำคม ${tag}`);
  await expect(page.getByLabel("ผู้กล่าว")).toBeVisible();
});
