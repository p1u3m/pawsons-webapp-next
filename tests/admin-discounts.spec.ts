import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import { adminClient } from "./helpers/admin";
import { useAdminAndMember } from "./helpers/test-admin";
import { signInBrowser } from "./helpers/test-user";

const users = useAdminAndMember();
const code = `E2E${randomUUID().slice(0, 6).toUpperCase()}`;

test.afterAll(async () => {
  await adminClient()?.from("discount_codes").delete().like("code", `${code}%`);
});

test("an admin creates a code, switches it off and deletes it", async ({ page, context }) => {
  await signInBrowser(context, users.admin!);
  await page.goto("/admin/discounts");
  await page.getByLabel("โค้ด").fill(code.toLowerCase());
  await page.getByLabel("ชนิด").selectOption("percent");
  await page.getByLabel("มูลค่า").fill("10");
  await page.getByRole("button", { name: "สร้างโค้ด" }).click();

  const row = page.getByRole("row").filter({ hasText: code });
  await expect(row).toBeVisible();
  await expect(row).toContainText("ลด 10%");
  await expect(row).toContainText("เปิดใช้");

  await row.getByRole("button", { name: "ปิดใช้" }).click();
  await expect(row.getByRole("button", { name: "เปิดใช้" })).toBeVisible();
  const { data } = await adminClient()!
    .from("discount_codes")
    .select("active,kind,value")
    .eq("code", code)
    .single();
  expect(data).toEqual({ active: false, kind: "percent", value: 10 });

  await row.getByRole("button", { name: "ลบ" }).click();
  await expect(page.getByRole("row").filter({ hasText: code })).toHaveCount(0);
});

test("a code that exists already is refused, a used code cannot be deleted", async ({
  page,
  context,
}) => {
  const used = `${code}U`;
  await adminClient()!
    .from("discount_codes")
    .insert({ code: used, kind: "amount", value: 5000, used_count: 2 });
  await signInBrowser(context, users.admin!);
  await page.goto("/admin/discounts");
  await page.getByLabel("โค้ด").fill(used);
  await page.getByLabel("ชนิด").selectOption("amount");
  await page.getByLabel("มูลค่า").fill("50");
  await page.getByRole("button", { name: "สร้างโค้ด" }).click();
  await expect(page.getByText("มีโค้ดนี้แล้ว")).toBeVisible();

  const row = page.getByRole("row").filter({ hasText: used });
  await expect(row).toContainText("ลด ฿50");
  await expect(row).toContainText("ใช้แล้ว 2");
  await expect(row.getByRole("button", { name: "ลบ" })).toHaveCount(0);
});
