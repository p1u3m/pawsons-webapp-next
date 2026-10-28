import type Stripe from "stripe";

export type RefundableOrder = {
  id: string;
  total_satang: number;
  stripe_session_id: string | null;
  stripe_payment_intent: string | null;
};

export type RefundResult =
  | { ok: true; refundId: string; amount: number; paymentIntent: string }
  | { ok: false; reason: "no_payment" | "partly_refunded" | "failed" };

/** Refunds that count: done, or on their way (a bank transfer back can stay pending a while). */
const COUNTS = new Set(["succeeded", "pending", "requires_action"]);

async function paymentIntentOf(stripe: Stripe, order: RefundableOrder): Promise<string | null> {
  if (order.stripe_payment_intent) return order.stripe_payment_intent;
  if (!order.stripe_session_id) return null;
  const session = await stripe.checkout.sessions.retrieve(order.stripe_session_id);
  const intent = session.payment_intent;
  return typeof intent === "string" ? intent : (intent?.id ?? null);
}

/**
 * Refunds a paid order in full, in Stripe. Safe to repeat: a refund that already covers the
 * order (made here before, or in the Dashboard) is returned instead of making another, and a
 * new one carries an idempotency key per order, so Stripe never pays back twice. The amount is
 * the order's total, which is exactly what Stripe charged (`assertOrderAddsUp`).
 */
export async function refundInStripe(
  stripe: Stripe,
  order: RefundableOrder,
): Promise<RefundResult> {
  const paymentIntent = await paymentIntentOf(stripe, order);
  if (!paymentIntent) return { ok: false, reason: "no_payment" };

  const existing = (
    await stripe.refunds.list({ payment_intent: paymentIntent, limit: 20 })
  ).data.filter((refund) => COUNTS.has(refund.status ?? ""));
  const already = existing.reduce((sum, refund) => sum + refund.amount, 0);
  if (already >= order.total_satang) {
    const refund = existing[0];
    return { ok: true, refundId: refund.id, amount: order.total_satang, paymentIntent };
  }
  // Some money already went back another way: the right next step needs a person.
  if (already > 0) return { ok: false, reason: "partly_refunded" };

  const refund = await stripe.refunds.create(
    {
      payment_intent: paymentIntent,
      amount: order.total_satang,
      metadata: { app: "pawsons-next", order_id: order.id },
    },
    { idempotencyKey: `pawsons-refund-${order.id}` },
  );
  if (!COUNTS.has(refund.status ?? "") || refund.amount !== order.total_satang) {
    return { ok: false, reason: "failed" };
  }
  return { ok: true, refundId: refund.id, amount: refund.amount, paymentIntent };
}
