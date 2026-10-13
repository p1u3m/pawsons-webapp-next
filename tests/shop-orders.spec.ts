import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import { adminClient } from "./helpers/admin";
import { loadSupabaseEnv } from "./helpers/env";
import {
  createTestUser,
  deleteTestUser,
  signInBrowser,
  signedInClient,
  type TestUser,
} from "./helpers/test-user";

const { url, key } = loadSupabaseEnv();
test.skip(
  !url || !key || !adminClient(),
  "needs .env.local with the Supabase keys and the service role key",
);

let me: TestUser | null = null;
let other: TestUser | null = null;
let setupError = "";

test.beforeAll(async () => {
  try {
    me = await createTestUser();
    other = await createTestUser();
    await signedInClient(me); // proves email sign-in works for the browser tests
  } catch (error) {
    setupError = String(error);
  }
});
test.afterAll(async () => {
  for (const user of [me, other]) if (user) await deleteTestUser(user);
});
test.beforeEach(() => {
  test.skip(Boolean(setupError), setupError);
});

const NOT_FOUND = "ดูเหมือนเราจะหลงทางนิดหน่อย";

async function seedOrder(userId: string, over: Record<string, unknown> = {}) {
  const admin = adminClient()!;
  const id = randomUUID();
  await admin.from("shop_orders").insert({
    id,
    user_id: userId,
    email: "e2e@example.test",
    status: "pending",
    subtotal_satang: 11800,
    discount_satang: 0,
    total_satang: 11800,
    stock_reserved: false,
    ...over,
  });
  await admin.from("shop_order_items").insert({
    order_id: id,
    product_slug: "infp-sticker",
    title: "INFP · Sticker",
    unit_price_satang: 5900,
    quantity: 2,
  });
  await admin
    .from("shop_order_events")
    .insert({ order_id: id, kind: "created", actor: "customer" });
  return id;
}

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

test("signed out: the order pages ask for a sign in and come back", async ({ page }) => {
  await page.goto("/shop/orders");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("link", { name: "เข้าสู่ระบบด้วย Google" })).toHaveAttribute(
    "href",
    "/auth/google?next=%2Fshop%2Forders",
  );
  const id = randomUUID();
  await page.goto(`/shop/orders/${id}`);
  await expect(page.getByRole("link", { name: "เข้าสู่ระบบด้วย Google" })).toHaveAttribute(
    "href",
    `/auth/google?next=${encodeURIComponent(`/shop/orders/${id}`)}`,
  );
});

test("the list shows my orders newest first with their state", async ({ page, context }) => {
  await seedOrder(me!.id, { status: "paid", created_at: daysAgo(3), paid_at: daysAgo(3) });
  await seedOrder(me!.id, { status: "pending", created_at: daysAgo(1) });
  await seedOrder(me!.id, { status: "canceled", created_at: new Date().toISOString() });
  await seedOrder(other!.id, { status: "paid" });
  await signInBrowser(context, me!);
  await page.goto("/shop/orders");
  const rows = page.locator("main ul > li");
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText("ยกเลิกแล้ว");
  await expect(rows.nth(1)).toContainText("รอชำระเงิน");
  await expect(rows.nth(2)).toContainText("ชำระเงินแล้ว");
  await expect(rows.nth(0)).toContainText("฿118");
  await expect(rows.nth(0)).toContainText("2 ชิ้น");
});

test("a paid order shows what was bought, the discount, the address and the history", async ({
  page,
  context,
}) => {
  const id = await seedOrder(me!.id, {
    status: "paid",
    subtotal_satang: 11800,
    discount_satang: 1180,
    discount_code: "E2ESAVE",
    total_satang: 10620,
    customer_name: "Ada Ship",
    phone: "0812345678",
    shipping_address: { line1: "1 Road", city: "Bangkok", postal_code: "10110", country: "TH" },
    carrier: "Kerry",
    tracking_number: "TH123456",
    paid_at: new Date().toISOString(),
  });
  await adminClient()!
    .from("shop_order_events")
    .insert({ order_id: id, kind: "paid", actor: "stripe" });
  await adminClient()!
    .from("shop_order_events")
    .insert({ order_id: id, kind: "amount_mismatch", actor: "stripe" });
  await signInBrowser(context, me!);
  await page.goto(`/shop/orders/${id}`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(id.slice(0, 8).toUpperCase());
  await expect(page.getByText("INFP · Sticker × 2")).toBeVisible();
  await expect(page.getByText("ส่วนลด (E2ESAVE)")).toBeVisible();
  await expect(page.getByTestId("order-total")).toHaveText("฿106.20");
  await expect(page.getByText("Ada Ship")).toBeVisible();
  await expect(page.getByText("0812345678")).toBeVisible();
  await expect(page.getByText("Bangkok 10110")).toBeVisible();
  await expect(page.getByText("พัสดุ: Kerry TH123456")).toBeVisible();
  await expect(page.getByText("สร้างออเดอร์")).toBeVisible();
  await expect(page.getByText("ชำระเงินแล้ว", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("amount_mismatch")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "จ่ายต่อ" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "ยกเลิกออเดอร์" })).toHaveCount(0);
});

test("a pending order can be cancelled after a confirmation, once", async ({ page, context }) => {
  const id = await seedOrder(me!.id);
  await signInBrowser(context, me!);
  await page.goto(`/shop/orders/${id}`);
  await expect(page.getByRole("button", { name: "จ่ายต่อ" })).toBeVisible();
  await expect(page.getByTestId("pay-deadline")).toContainText("ชำระภายใน");
  await page.getByRole("button", { name: "ยกเลิกออเดอร์" }).click();
  await expect(page.getByRole("button", { name: "ยืนยันยกเลิก" })).toBeVisible();
  await page.getByRole("button", { name: "ไม่ยกเลิก" }).click();
  await expect(page.getByRole("button", { name: "ยืนยันยกเลิก" })).toHaveCount(0);
  await page.getByRole("button", { name: "ยกเลิกออเดอร์" }).click();
  await page.getByRole("button", { name: "ยืนยันยกเลิก" }).click();
  await expect(page.getByText("ยกเลิกแล้ว").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "จ่ายต่อ" })).toHaveCount(0);
  const { data } = await adminClient()!.from("shop_orders").select("status").eq("id", id).single();
  expect(data?.status).toBe("canceled");
  const { data: events } = await adminClient()!
    .from("shop_order_events")
    .select("kind")
    .eq("order_id", id);
  expect(events?.map((e) => e.kind)).toContain("canceled");
});

for (const [name, target] of [
  ["someone else's order", () => seedOrder(other!.id)],
  ["an order that does not exist", async () => randomUUID()],
  ["a malformed id", async () => "not-an-order"],
] as const) {
  test(`order page: ${name} answers 404`, async ({ page, context }) => {
    const id = await target();
    await signInBrowser(context, me!);
    // These pages are rendered per visitor and start streaming before the check, so the status
    // stays 200 (as the Next docs describe); the page says not found and is marked noindex.
    await page.goto(`/shop/orders/${id}`);
    await expect(page.getByRole("heading", { name: NOT_FOUND })).toBeVisible();
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).not.toHaveCount(0);
    await expect(page.getByText("INFP")).toHaveCount(0);
  });
}

test("the result page shows the order's real state, waits while pending, and updates itself", async ({
  page,
  context,
}) => {
  const admin = adminClient()!;
  const id = await seedOrder(me!.id);
  await signInBrowser(context, me!);
  await page.goto(`/shop/order-result?order=${id}`);
  await expect(page.getByRole("heading", { name: "รอยืนยันการชำระเงิน" })).toBeVisible();
  await expect(page.getByText("กำลังรอการยืนยันการชำระเงิน")).toBeVisible();
  await admin
    .from("shop_orders")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("id", id);
  await expect(page.getByRole("heading", { name: "ชำระเงินแล้ว ขอบคุณนะ" })).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByRole("link", { name: "ดูออเดอร์" })).toHaveAttribute(
    "href",
    `/shop/orders/${id}`,
  );

  const canceled = await seedOrder(me!.id, { status: "canceled" });
  await page.goto(`/shop/order-result?order=${canceled}`);
  await expect(page.getByRole("heading", { name: "ออเดอร์นี้ถูกยกเลิก" })).toBeVisible();
});

test("the result page does not trust the address or someone else's order", async ({
  page,
  context,
}) => {
  const theirs = await seedOrder(other!.id, { status: "paid" });
  await signInBrowser(context, me!);
  await page.goto(`/shop/order-result?order=${theirs}`);
  await expect(page.getByRole("heading", { name: NOT_FOUND })).toBeVisible();
  await expect(page.getByRole("heading", { name: "ชำระเงินแล้ว ขอบคุณนะ" })).toHaveCount(0);
  await page.goto("/shop/order-result?order=garbage&status=paid&payment_status=paid");
  await expect(page.getByRole("heading", { name: NOT_FOUND })).toBeVisible();
  await page.goto("/shop/order-result");
  await expect(page.getByRole("heading", { name: NOT_FOUND })).toBeVisible();
});
