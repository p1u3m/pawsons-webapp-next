import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import { adminClient } from "./helpers/admin";
import { useAdminAndMember } from "./helpers/test-admin";
import { signInBrowser } from "./helpers/test-user";

const users = useAdminAndMember();

test("every admin tab names the admin, and a detail page names what it shows", async ({
  page,
  context,
}) => {
  await signInBrowser(context, users.admin!);
  await page.goto("/admin");
  await expect(page).toHaveTitle("ภาพรวม | Pawsons Admin");
  await page.goto("/admin/products/kumo-eye-mask");
  await expect(page).toHaveTitle(/^ผ้าปิดตา Kumo \| Pawsons Admin$/);
});

test("a search that finds nothing says what was searched and offers to clear it", async ({
  page,
  context,
}) => {
  await signInBrowser(context, users.admin!);
  await page.goto("/admin/orders?status=all&q=zzzz-none");
  await expect(page.getByText("ไม่พบออเดอร์ที่ตรงกับ “zzzz-none”")).toBeVisible();
  await expect(page.getByRole("link", { name: "ส่งออก CSV" })).toHaveCount(0);
  await page.getByRole("link", { name: "ล้างการค้นหา" }).first().click();
  await expect(page).toHaveURL(/\/admin\/orders\?status=all$/);

  await page.goto("/admin/products?q=zzzz-none");
  await expect(page.getByText("ไม่พบสินค้าที่ตรงกับ “zzzz-none”")).toBeVisible();
});

test("a missing product, post or order has its own heading and a way back", async ({
  page,
  context,
}) => {
  await signInBrowser(context, users.admin!);
  await page.goto("/admin/products/no-such-product");
  await expect(page.getByRole("heading", { level: 1, name: "ไม่พบสินค้านี้" })).toBeVisible();
  await expect(page.getByRole("link", { name: "สินค้าทั้งหมด" }).first()).toBeVisible();
  await page.goto("/admin/contents/999999999");
  await expect(page.getByRole("heading", { level: 1, name: "ไม่พบโพสต์นี้" })).toBeVisible();
  await page.goto(`/admin/orders/${randomUUID()}`);
  await expect(page.getByRole("heading", { level: 1, name: "ไม่พบออเดอร์นี้" })).toBeVisible();
});

test("order tabs show how many orders each holds, and a customer's orders are one tap away", async ({
  page,
  context,
}) => {
  const email = `polish-${randomUUID().slice(0, 6)}@example.test`;
  const id = randomUUID();
  await adminClient()!.from("shop_orders").insert({
    id,
    user_id: users.member!.id,
    email,
    status: "paid",
    paid_at: new Date().toISOString(),
    subtotal_satang: 5000,
    total_satang: 5000,
    stock_reserved: false,
  });
  await signInBrowser(context, users.admin!);
  await page.goto("/admin/orders");
  const tabs = page.getByRole("navigation", { name: "สถานะออเดอร์" });
  await expect(tabs.getByRole("link", { name: /^รอจัดส่ง \d+$/ })).toBeVisible();

  await page.goto(`/admin/orders/${id}`);
  await page.getByRole("link", { name: "ออเดอร์ทั้งหมดของลูกค้านี้" }).click();
  await expect(page).toHaveURL(
    new RegExp(`/admin/orders\\?status=all&q=${encodeURIComponent(email)}$`),
  );
  await expect(page.getByRole("link", { name: `#${id.slice(0, 8).toUpperCase()}` })).toBeVisible();

  await page.goto(`/admin/members?q=${encodeURIComponent(users.member!.email)}`);
  await expect(page.getByRole("table").getByRole("link", { name: /ออเดอร์/ })).toHaveAttribute(
    "href",
    `/admin/orders?status=all&q=${encodeURIComponent(users.member!.email)}`,
  );
});

test("a confirm panel closes with Escape or a click outside, and nothing is done", async ({
  page,
  context,
}) => {
  await signInBrowser(context, users.admin!);
  await page.goto("/admin/products/kumo-eye-mask");
  await page.waitForLoadState("networkidle");
  const panel = page.getByRole("group", { name: "ยืนยันการลบสินค้า" });
  await page.getByRole("button", { name: "ลบสินค้า" }).click();
  await expect(panel).toBeVisible();
  await expect(panel.getByRole("button", { name: "ไม่ลบ" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await page.getByRole("button", { name: "ลบสินค้า" }).click();
  await page.getByRole("heading", { level: 1 }).click();
  await expect(panel).toHaveCount(0);
  await expect(page).toHaveURL(/\/admin\/products\/kumo-eye-mask$/);
});

test("every confirm panel stays on a phone screen, wherever its button sits", async ({
  page,
  context,
}) => {
  const db = adminClient()!;
  const pending = randomUUID();
  const paid = randomUUID();
  const code = `FIT${randomUUID().slice(0, 5).toUpperCase()}`;
  await db.from("shop_orders").insert([
    {
      id: pending,
      user_id: users.member!.id,
      status: "pending",
      subtotal_satang: 5900,
      total_satang: 5900,
      stock_reserved: false,
    },
    {
      id: paid,
      user_id: users.member!.id,
      status: "paid",
      paid_at: new Date().toISOString(),
      subtotal_satang: 5900,
      total_satang: 5900,
      stock_reserved: false,
    },
  ]);
  await db.from("discount_codes").insert({ code, kind: "percent", value: 5, used_count: 1 });
  try {
    await signInBrowser(context, users.admin!);
    await page.setViewportSize({ width: 375, height: 812 });
    const cases: [string, string, string][] = [
      ["/admin/products/kumo-eye-mask", "ลบสินค้า", "ยืนยันการลบสินค้า"],
      [`/admin/orders/${paid}`, "คืนเงิน", "ยืนยันการคืนเงิน"],
      [`/admin/orders/${pending}`, "ยกเลิกออเดอร์", "ยืนยันการยกเลิกออเดอร์"],
    ];
    for (const [path, button, question] of cases) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await page.getByRole("button", { name: button }).click();
      const box = (await page.getByRole("group", { name: question }).boundingBox())!;
      expect(box.x, path).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, path).toBeLessThanOrEqual(375);
    }
    await page.goto("/admin/discounts");
    await page.waitForLoadState("networkidle");
    await page
      .getByRole("listitem")
      .filter({ hasText: code })
      .getByRole("button", { name: "ลบ" })
      .click();
    const box = (await page.getByRole("group", { name: "ยืนยันการลบโค้ด" }).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(375);
  } finally {
    await db.from("discount_codes").delete().eq("code", code);
  }
});
