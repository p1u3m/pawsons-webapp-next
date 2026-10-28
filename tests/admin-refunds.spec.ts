import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import Stripe from "stripe";
import { adminClient } from "./helpers/admin";
import { loadSupabaseEnv } from "./helpers/env";
import { useAdminAndMember } from "./helpers/test-admin";
import { signInBrowser } from "./helpers/test-user";

loadSupabaseEnv();
const stripeKey = process.env.STRIPE_API_KEY;
const users = useAdminAndMember();
test.skip(!stripeKey?.startsWith("sk_test_"), "needs a sandbox STRIPE_API_KEY in .env.local");

const slug = `e2e-refund-${randomUUID().slice(0, 6)}`;

test.beforeAll(async () => {
  await adminClient()
    ?.from("shop_products")
    .insert({
      slug,
      title: `Refund ${slug}`,
      kind: "mug",
      price_satang: 5900,
      stock_qty: 3,
    });
});
test.afterAll(async () => {
  await adminClient()?.from("shop_products").delete().eq("slug", slug);
});

/** A real sandbox card payment for 118 baht, and a paid order that points at it. */
async function paidOrder() {
  const stripe = new Stripe(stripeKey!);
  const intent = await stripe.paymentIntents.create({
    amount: 11800,
    currency: "thb",
    payment_method: "pm_card_visa",
    automatic_payment_methods: { enabled: true, allow_redirects: "never" },
    confirm: true,
    metadata: { app: "pawsons-next", e2e: "refund" },
  });
  const id = randomUUID();
  const db = adminClient()!;
  await db.from("shop_orders").insert({
    id,
    user_id: users.member!.id,
    email: "e2e-refund@example.test",
    status: "paid",
    paid_at: new Date().toISOString(),
    subtotal_satang: 11800,
    total_satang: 11800,
    stock_reserved: false,
    stripe_payment_intent: intent.id,
  });
  await db.from("shop_order_items").insert({
    order_id: id,
    product_slug: slug,
    title: `Refund ${slug}`,
    unit_price_satang: 5900,
    quantity: 2,
  });
  return { id, intent: intent.id, stripe };
}

test("an admin refunds a paid order in full: Stripe pays back, the order and stock follow", async ({
  page,
  context,
}) => {
  test.setTimeout(120_000);
  const { id, intent, stripe } = await paidOrder();
  await signInBrowser(context, users.admin!);
  await page.goto(`/admin/orders/${id}`);
  await page.waitForLoadState("networkidle");

  await page.getByRole("button", { name: "คืนเงิน" }).click();
  const confirm = page.getByRole("group", { name: "ยืนยันการคืนเงิน" });
  await expect(confirm).toContainText("฿118");
  await expect(confirm.getByRole("checkbox", { name: "คืนสต็อก" })).toBeChecked();
  await confirm.getByRole("button", { name: "ยืนยันคืนเงิน" }).click();

  await expect(page.getByTestId("order-badge")).toHaveText("คืนเงินแล้ว", { timeout: 30_000 });
  await expect(page.getByRole("button", { name: "คืนเงิน" })).toHaveCount(0);
  await expect(page.getByText("คืนเงินแล้ว (แอดมิน)")).toBeVisible();

  const db = adminClient()!;
  const { data: order } = await db
    .from("shop_orders")
    .select("status,refunded_satang,stripe_refund_id")
    .eq("id", id)
    .single();
  expect(order?.status).toBe("refunded");
  expect(order?.refunded_satang).toBe(11800);
  expect(order?.stripe_refund_id).toMatch(/^re_/);
  const { data: product } = await db
    .from("shop_products")
    .select("stock_qty")
    .eq("slug", slug)
    .single();
  expect(product?.stock_qty).toBe(5);

  const refunds = await stripe.refunds.list({ payment_intent: intent });
  expect(refunds.data.map((r) => [r.id, r.amount])).toEqual([[order!.stripe_refund_id, 11800]]);
});

test("there is no refund button on an unpaid order, and a refunded one leaves the queue", async ({
  page,
  context,
}) => {
  const id = randomUUID();
  await adminClient()!.from("shop_orders").insert({
    id,
    user_id: users.member!.id,
    status: "pending",
    subtotal_satang: 5900,
    total_satang: 5900,
    stock_reserved: false,
  });
  await signInBrowser(context, users.admin!);
  await page.goto(`/admin/orders/${id}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: "คืนเงิน" })).toHaveCount(0);

  await page.goto("/admin/orders");
  const tabs = page.getByRole("navigation", { name: "สถานะออเดอร์" });
  await expect(tabs.getByRole("link", { name: /^คืนเงิน \d+$/ })).toBeVisible();
});
