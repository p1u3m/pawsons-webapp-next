import type Stripe from "stripe";

/** Stripe needs at least 30 minutes; the extra minute is a margin for clock drift. */
export const CHECKOUT_LIFETIME_SECONDS = 30 * 60 + 60;

export type CheckoutOrder = {
  id: string;
  user_id: string;
  email: string | null;
  subtotal_satang: number;
  discount_satang: number;
  discount_code: string | null;
  total_satang: number;
};

/** The coupon of an order has an id the order's id gives, so a cancel can remove it without storing it. */
export function couponIdFor(orderId: string): string {
  return `pawsons-${orderId}`;
}

export type CheckoutLine = { title: string; unit_price_satang: number; quantity: number };

export function linesSubtotal(lines: CheckoutLine[]): number {
  return lines.reduce((sum, line) => sum + line.unit_price_satang * line.quantity, 0);
}

export function expectedTotal(lines: CheckoutLine[], discountSatang: number): number {
  return linesSubtotal(lines) - discountSatang;
}

/** The database priced the order; this refuses to ask Stripe for anything that does not match. */
export function assertOrderAddsUp(order: CheckoutOrder, lines: CheckoutLine[]): void {
  if (
    lines.length === 0 ||
    linesSubtotal(lines) !== order.subtotal_satang ||
    expectedTotal(lines, order.discount_satang) !== order.total_satang
  ) {
    throw new Error("The order does not add up; refusing to ask Stripe for money");
  }
}

type SessionInput = {
  order: CheckoutOrder;
  lines: CheckoutLine[];
  origin: string;
  testMode: boolean;
};

export function buildSessionParams(
  input: SessionInput & { couponId: string | null; nowSeconds: number },
): Stripe.Checkout.SessionCreateParams {
  const { order, lines, origin, testMode, couponId, nowSeconds } = input;
  return {
    mode: "payment",
    currency: "thb",
    allowed_payment_method_types: ["card", "promptpay"],
    customer_email: order.email ?? undefined,
    client_reference_id: order.id,
    shipping_address_collection: { allowed_countries: ["TH"] },
    phone_number_collection: { enabled: true },
    expires_at: nowSeconds + CHECKOUT_LIFETIME_SECONDS,
    ...(couponId ? { discounts: [{ coupon: couponId }] } : {}),
    line_items: lines.map((line) => ({
      price_data: {
        currency: "thb",
        unit_amount: line.unit_price_satang,
        product_data: { name: testMode ? `${line.title} (สินค้าทดสอบ)` : line.title },
      },
      quantity: line.quantity,
    })),
    success_url: `${origin}/shop/order-result?order=${order.id}`,
    cancel_url: `${origin}/shop/orders/${order.id}`,
    metadata: { app: "pawsons-next", order_id: order.id, user_id: order.user_id },
    // On the payment too, so it can be searched for and refunded in the Stripe Dashboard.
    payment_intent_data: { metadata: { app: "pawsons-next", order_id: order.id } },
  };
}

/**
 * Makes the Checkout Session for an order. A discount becomes a one-off amount_off coupon so
 * that Stripe's total is exactly the order total. The idempotency keys make a retry safe.
 */
export async function createOrderSession(
  stripe: Stripe,
  input: SessionInput,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): Promise<{ session: Stripe.Checkout.Session; couponId: string | null }> {
  const { order, lines } = input;
  assertOrderAddsUp(order, lines);
  let couponId: string | null = null;
  if (order.discount_satang > 0) {
    const coupon = await stripe.coupons.create(
      {
        id: couponIdFor(order.id),
        amount_off: order.discount_satang,
        currency: "thb",
        duration: "once",
        max_redemptions: 1,
        name: `โค้ด ${order.discount_code ?? "ส่วนลด"}`,
      },
      { idempotencyKey: `coupon-${order.id}` },
    );
    couponId = coupon.id;
  }
  try {
    const session = await stripe.checkout.sessions.create(
      buildSessionParams({ ...input, couponId, nowSeconds }),
      { idempotencyKey: `order-${order.id}` },
    );
    return { session, couponId };
  } catch (error) {
    if (couponId) await stripe.coupons.del(couponId).catch(() => {});
    throw error;
  }
}

/** An order that ended unpaid will never use its coupon; remove it. Best effort: a leftover coupon is harmless. */
export async function releaseOrderCoupon(stripe: Stripe, orderId: string): Promise<void> {
  await stripe.coupons.del(couponIdFor(orderId)).catch(() => {});
}
