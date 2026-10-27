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

test("a code that exists already is refused; a used code is deleted after a second tap and its orders keep their history", async ({
  page,
  context,
}) => {
  const used = `${code}U`;
  const db = adminClient()!;
  const { data: created } = await db
    .from("discount_codes")
    .insert({ code: used, kind: "amount", value: 5000, used_count: 2 })
    .select("id")
    .single();
  const orderId = randomUUID();
  await db.from("shop_orders").insert({
    id: orderId,
    user_id: users.member!.id,
    status: "paid",
    subtotal_satang: 15000,
    discount_satang: 5000,
    total_satang: 10000,
    discount_code: used,
    discount_code_id: created!.id,
    stock_reserved: false,
  });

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
  await row.getByRole("button", { name: "ลบ" }).click();
  await expect(row).toContainText("ใช้ไปแล้ว 2 ครั้ง");
  await row.getByRole("button", { name: "ยืนยันลบ" }).click();
  await expect(page.getByRole("row").filter({ hasText: used })).toHaveCount(0);

  const { data: order } = await db
    .from("shop_orders")
    .select("discount_code,discount_satang,discount_code_id")
    .eq("id", orderId)
    .single();
  expect(order).toEqual({ discount_code: used, discount_satang: 5000, discount_code_id: null });
});

test("editing a code's limits opens below the row without moving the columns", async ({
  page,
  context,
}) => {
  const limited = `${code}L`;
  await adminClient()!.from("discount_codes").insert({ code: limited, kind: "percent", value: 5 });
  await signInBrowser(context, users.admin!);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/admin/discounts");
  const headers = page.getByRole("columnheader");
  await expect(headers.first()).toBeVisible();
  const before = await headers.evaluateAll((cells) =>
    cells.map((c) => Math.round(c.getBoundingClientRect().x)),
  );

  const row = page.getByRole("row").filter({ hasText: limited });
  await row.getByRole("button", { name: "แก้" }).click();
  const uses = page.getByRole("spinbutton", { name: `ใช้ได้กี่ครั้ง (${limited})` });
  await expect(uses).toBeVisible();
  const after = await headers.evaluateAll((cells) =>
    cells.map((c) => Math.round(c.getBoundingClientRect().x)),
  );
  expect(after).toEqual(before);

  await uses.fill("5");
  await page.getByRole("button", { name: `บันทึกการแก้ ${limited}` }).click();
  await expect(uses).toHaveCount(0);
  await expect(row).toContainText("ใช้แล้ว 0 / 5");
  const { data } = await adminClient()!
    .from("discount_codes")
    .select("max_uses")
    .eq("code", limited)
    .single();
  expect(data?.max_uses).toBe(5);
});
