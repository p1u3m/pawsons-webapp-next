import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { test, expect } from "@playwright/test";
import Stripe from "stripe";
import { couponIdFor, createOrderSession, releaseOrderCoupon } from "../src/lib/shop/checkout";
import { adminClient } from "./helpers/admin";
import { loadSupabaseEnv } from "./helpers/env";
import { createTestUser, deleteTestUser, signedInClient } from "./helpers/test-user";

loadSupabaseEnv();
const stripeKey = process.env.STRIPE_API_KEY;
test.skip(
  !stripeKey?.startsWith("sk_test_") || !adminClient(),
  "needs a sandbox STRIPE_API_KEY and SUPABASE_SERVICE_ROLE_KEY in .env.local",
);

const SLUGS = ["kumo-eye-mask", "julian-coaster"];
const ITEMS = [
  { slug: "kumo-eye-mask", quantity: 2 },
  { slug: "julian-coaster", quantity: 1 },
];

async function stockOf(admin: SupabaseClient) {
  const { data } = await admin.from("shop_products").select("slug,stock_qty").in("slug", SLUGS);
  return Object.fromEntries((data ?? []).map((row) => [row.slug, row.stock_qty]));
}

test("Stripe amount_total equals total_satang with and without a discount, and cancelling gives everything back", async () => {
  test.setTimeout(180_000);
  const admin = adminClient()!;
  const stripe = new Stripe(stripeKey!);
  const user = await createTestUser();
  const tag = randomUUID().slice(0, 8).toUpperCase();
  const codes = {
    percent: `E2EP${tag}`,
    fixed: `E2EF${tag}`,
    big: `E2EB${tag}`,
  };
  const sessions: string[] = [];
  const coupons: string[] = [];
  const couponOrders: string[] = [];
  try {
    const { client } = await signedInClient(user);
    await admin.from("discount_codes").insert([
      { code: codes.percent, kind: "percent", value: 10, max_uses: 5 },
      { code: codes.fixed, kind: "amount", value: 500, max_uses: 5 },
      { code: codes.big, kind: "amount", value: 999999, max_uses: 5 },
    ]);
    const before = await stockOf(admin);

    // 52700 satang before any discount: 2 x 19900 + 1 x 12900.
    const cases = [
      { name: "no code", code: null, discount: 0 },
      { name: "percent", code: codes.percent, discount: 5270 },
      { name: "fixed amount", code: codes.fixed, discount: 500 },
      { name: "largest possible (leaves 10 baht)", code: codes.big, discount: 51700 },
    ];
    for (const c of cases) {
      const quote = await client.rpc("shop_quote", { p_items: ITEMS, p_code: c.code ?? undefined });
      expect(quote.data.total_satang, `${c.name}: the cart quote`).toBe(52700 - c.discount);

      const placed = await client.rpc("shop_place_order", {
        p_items: ITEMS,
        p_code: c.code ?? undefined,
      });
      expect(placed.error, c.name).toBeNull();
      const orderId = placed.data as string;
      const { data: order } = await client
        .from("shop_orders")
        .select("id,user_id,email,subtotal_satang,discount_satang,discount_code,total_satang")
        .eq("id", orderId)
        .single();
      const { data: lines } = await client
        .from("shop_order_items")
        .select("title,unit_price_satang,quantity")
        .eq("order_id", orderId);
      expect(order!.subtotal_satang, c.name).toBe(52700);
      expect(order!.discount_satang, c.name).toBe(c.discount);
      expect(order!.total_satang, `${c.name}: the order matches the quote`).toBe(
        quote.data.total_satang,
      );

      const { session, couponId } = await createOrderSession(stripe, {
        order: order!,
        lines: lines!,
        origin: "http://localhost:3100",
        testMode: true,
      });
      sessions.push(session.id);
      if (couponId) {
        coupons.push(couponId);
        couponOrders.push(order!.id);
        expect(couponId, `${c.name}: the coupon id comes from the order id`).toBe(
          couponIdFor(order!.id),
        );
        const made = await stripe.coupons.retrieve(couponId);
        expect(made.amount_off, c.name).toBe(c.discount);
      }

      const fresh = await stripe.checkout.sessions.retrieve(session.id);
      expect(fresh.currency, c.name).toBe("thb");
      expect(fresh.amount_subtotal, `${c.name}: Stripe subtotal`).toBe(order!.subtotal_satang);
      expect(fresh.amount_total, `${c.name}: Stripe total`).toBe(order!.total_satang);
      expect(fresh.total_details?.amount_discount ?? 0, `${c.name}: Stripe discount`).toBe(
        order!.discount_satang,
      );
      expect(fresh.metadata?.order_id).toBe(order!.id);
      expect(fresh.metadata?.app).toBe("pawsons-next");

      const attached = await client.rpc("shop_attach_session", {
        p_order_id: order!.id,
        p_session_id: session.id,
        p_url: session.url!,
      });
      expect(attached.data, c.name).toBe(true);
    }

    // Everything that was reserved is held now; cancelling returns all of it.
    const held = await stockOf(admin);
    expect(held["kumo-eye-mask"]).toBe(before["kumo-eye-mask"] - 8);
    expect(held["julian-coaster"]).toBe(before["julian-coaster"] - 4);
    const { data: pending } = await client.from("shop_orders").select("id").eq("status", "pending");
    expect(pending).toHaveLength(4);
    for (const order of pending!) {
      const cancelled = await client.rpc("shop_cancel_my_order", { p_order_id: order.id });
      expect(cancelled.data).toBe(true);
    }
    expect(await stockOf(admin)).toEqual(before);

    // A cancelled order's coupon is removed from Stripe by the order id alone, and once is enough.
    expect(couponOrders).toHaveLength(3);
    for (const orderId of couponOrders) {
      await releaseOrderCoupon(stripe, orderId);
      await expect(stripe.coupons.retrieve(couponIdFor(orderId))).rejects.toMatchObject({
        code: "resource_missing",
      });
      await releaseOrderCoupon(stripe, orderId);
    }
    const { data: used } = await admin
      .from("discount_codes")
      .select("code,used_count")
      .in("code", Object.values(codes));
    expect(used?.map((row) => row.used_count)).toEqual([0, 0, 0]);
  } finally {
    for (const id of sessions) await stripe.checkout.sessions.expire(id).catch(() => {});
    for (const id of coupons) await stripe.coupons.del(id).catch(() => {});
    // The user's orders point at the codes, so they go first.
    await deleteTestUser(user);
    await admin.from("discount_codes").delete().in("code", Object.values(codes));
  }
});
