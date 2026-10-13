type ShippingLike = {
  name?: string | null;
  address?: {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
  } | null;
};

/** The parts of a Stripe Checkout Session this shop reads. */
export type SessionLike = {
  id: string;
  payment_status?: string;
  amount_total?: number | null;
  currency?: string | null;
  metadata?: Record<string, string> | null;
  customer_details?: { email?: string | null; name?: string | null; phone?: string | null } | null;
  collected_information?: { shipping_details?: ShippingLike | null } | null;
  shipping_details?: ShippingLike | null;
};

export const HANDLED_EVENTS = [
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.async_payment_failed",
  "checkout.session.expired",
] as const;

export type MarkPaidArgs = {
  orderId: string;
  sessionId: string;
  amountTotal: number;
  email: string | null;
  name: string | null;
  phone: string | null;
  address: Record<string, string | null> | null;
};

export type MarkPaidResult =
  "paid" | "already_paid" | "canceled" | "amount_mismatch" | "session_mismatch" | "not_found";

export type WebhookDeps = {
  markPaid(args: MarkPaidArgs): Promise<MarkPaidResult>;
  expire(orderId: string, sessionId: string): Promise<boolean>;
};

export type WebhookOutcome = { status: number; body: Record<string, unknown> };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ignored = (why: string): WebhookOutcome => ({ status: 200, body: { ignored: why } });

/** The buyer's name and address as Stripe collected them at checkout. */
export function shippingOf(session: SessionLike): {
  name: string | null;
  address: Record<string, string | null> | null;
} {
  const shipping =
    session.collected_information?.shipping_details ?? session.shipping_details ?? null;
  const a = shipping?.address;
  return {
    name: shipping?.name ?? session.customer_details?.name ?? null,
    address: a
      ? {
          line1: a.line1 ?? null,
          line2: a.line2 ?? null,
          city: a.city ?? null,
          state: a.state ?? null,
          postal_code: a.postal_code ?? null,
          country: a.country ?? null,
        }
      : null,
  };
}

/**
 * Decides what a verified Stripe event means for an order. Everything the database can say about
 * a payment is answered with 200 (it is recorded there); only a failure to reach the database
 * throws, so Stripe sends the event again.
 */
export async function handleStripeEvent(
  event: { type: string; data: { object: unknown } },
  deps: WebhookDeps,
): Promise<WebhookOutcome> {
  if (!(HANDLED_EVENTS as readonly string[]).includes(event.type)) return ignored("event");
  const session = event.data.object as SessionLike;
  const orderId = session.metadata?.order_id;
  // The Stripe account is shared with the old shop: only sessions this app made are ours.
  if (session.metadata?.app !== "pawsons-next" || !orderId || !UUID.test(orderId)) {
    return ignored("not ours");
  }

  if (
    event.type === "checkout.session.expired" ||
    event.type === "checkout.session.async_payment_failed"
  ) {
    const done = await deps.expire(orderId, session.id);
    return { status: 200, body: { state: done ? "canceled" : "unchanged" } };
  }

  if (session.currency !== "thb" || typeof session.amount_total !== "number")
    return ignored("amount");
  // A PromptPay session completes before the money arrives; the async event says it did.
  if (session.payment_status !== "paid") return { status: 200, body: { state: "pending" } };

  const shipping = shippingOf(session);
  const result = await deps.markPaid({
    orderId,
    sessionId: session.id,
    amountTotal: session.amount_total,
    email: session.customer_details?.email ?? null,
    name: shipping.name,
    phone: session.customer_details?.phone ?? null,
    address: shipping.address,
  });
  if (result === "not_found" || result === "session_mismatch") return ignored(result);
  return { status: 200, body: { state: result } };
}
