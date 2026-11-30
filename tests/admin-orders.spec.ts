import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import { adminClient } from "./helpers/admin";
import { useAdminAndMember } from "./helpers/test-admin";
import { signInBrowser } from "./helpers/test-user";

const users = useAdminAndMember();

async function seedOrder(userId: string, over: Record<string, unknown>) {
  const id = randomUUID();
  const db = adminClient()!;
  const { error } = await db.from("shop_orders").insert({
    id,
    user_id: userId,
    email: "e2e-admin-orders@example.test",
    customer_name: "E2E Buyer",
    subtotal_satang: 11800,
    total_satang: 11800,
    stock_reserved: false,
    ...over,
  });
  if (error) throw new Error(error.message);
  await db.from("shop_order_items").insert({
    order_id: id,
    product_slug: "kumo-eye-mask",
    title: "Kumo Eye Mask",
    unit_price_satang: 5900,
    quantity: 2,
  });
  return id;
}
const short = (id: string) => id.slice(0, 8).toUpperCase();

test("an admin ships a paid order and the member sees the parcel number", async ({
  page,
  context,
}) => {
  const id = await seedOrder(users.member!.id, {
    status: "paid",
    paid_at: new Date().toISOString(),
  });
  await signInBrowser(context, users.admin!);
  await page.goto("/admin/orders");
  await page.getByRole("link", { name: `#${short(id)}` }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: `ออเดอร์ #${short(id)}` }),
  ).toBeVisible();
  await expect(page.getByText("Kumo Eye Mask")).toBeVisible();
  await page.getByLabel("ขนส่ง").fill("Kerry");
  await page.getByLabel("เลขพัสดุ").fill("TH123");
  await page.getByRole("button", { name: "บันทึกการจัดส่ง" }).click();
  await expect(page.getByRole("status").filter({ hasText: "บันทึกการจัดส่งแล้ว" })).toBeVisible();
  await expect(page.getByTestId("order-badge")).toHaveText("จัดส่งแล้ว");

  const { data } = await adminClient()!
    .from("shop_orders")
    .select("fulfillment_status,carrier,tracking_number")
    .eq("id", id)
    .single();
  expect(data).toEqual({
    fulfillment_status: "shipped",
    carrier: "Kerry",
    tracking_number: "TH123",
  });

  await context.clearCookies();
  await signInBrowser(context, users.member!);
  await page.goto(`/shop/orders/${id}`);
  await expect(page.getByText("TH123")).toBeVisible();
});

test("an admin cancels an unpaid order", async ({ page, context }) => {
  const id = await seedOrder(users.member!.id, { status: "pending" });
  await signInBrowser(context, users.admin!);
  await page.goto("/admin/orders?status=pending");
  await page.getByRole("link", { name: `#${short(id)}` }).click();
  await expect(page.getByRole("button", { name: "บันทึกการจัดส่ง" })).toHaveCount(0);
  await page.getByRole("button", { name: "ยกเลิกออเดอร์" }).click();
  await page.getByRole("button", { name: "ยืนยันยกเลิก" }).click();
  await expect(page.getByTestId("order-badge")).toHaveText("ยกเลิกแล้ว");
  const { data } = await adminClient()!.from("shop_orders").select("status").eq("id", id).single();
  expect(data?.status).toBe("canceled");
});

test("the list filters by status and an unknown order is not found", async ({ page, context }) => {
  const paid = await seedOrder(users.member!.id, {
    status: "paid",
    paid_at: new Date().toISOString(),
    fulfillment_status: "shipped",
    tracking_number: "X1",
  });
  await signInBrowser(context, users.admin!);
  await page.goto("/admin/orders?status=to_ship");
  await expect(page.getByRole("link", { name: `#${short(paid)}` })).toHaveCount(0);
  await page.goto("/admin/orders?status=all&q=e2e-admin-orders");
  await expect(page.getByRole("link", { name: `#${short(paid)}` })).toBeVisible();
  await page.goto(`/admin/orders/${randomUUID()}`);
  await expect(page.getByText("ไม่พบออเดอร์นี้")).toBeVisible();
});

test("an admin's own order pages show only the admin's own orders", async ({ page, context }) => {
  const id = await seedOrder(users.member!.id, {
    status: "paid",
    paid_at: new Date().toISOString(),
  });
  await signInBrowser(context, users.admin!);
  await page.goto("/shop/orders");
  await expect(page.getByRole("heading", { level: 1, name: "ออเดอร์ของฉัน" })).toBeVisible();
  await expect(page.getByText(`#${short(id)}`)).toHaveCount(0);
  await page.goto(`/shop/orders/${id}`);
  await expect(page.getByRole("heading", { level: 1, name: `ออเดอร์ #${short(id)}` })).toHaveCount(
    0,
  );
  await page.goto(`/shop/order-result?order=${id}`);
  await expect(page.getByText("ดูเหมือนเราจะหลงทางนิดหน่อย")).toBeVisible();
});

test("orders download as CSV with the list's filters, for admins only", async ({
  page,
  context,
}) => {
  const id = await seedOrder(users.member!.id, {
    status: "paid",
    paid_at: new Date().toISOString(),
    phone: "0812345678",
  });
  await signInBrowser(context, users.admin!);
  await page.goto("/admin/orders?status=all&q=e2e-admin-orders");
  const href = await page.getByRole("link", { name: "ส่งออก CSV" }).getAttribute("href");
  expect(href).toBe("/admin/orders/export?status=all&q=e2e-admin-orders");

  const response = await page.request.get(href!);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/csv");
  expect(response.headers()["content-disposition"]).toContain("attachment");
  const body = await response.text();
  expect(body).toContain(short(id));
  expect(body).toContain("Kumo Eye Mask x 2");
  expect(body).toContain("0812345678");

  await context.clearCookies();
  await signInBrowser(context, users.member!);
  const denied = await page.request.get(href!, { maxRedirects: 0 });
  expect(denied.status()).toBe(307);
});
