"use server";

import { revalidatePage } from "@/lib/i18n/revalidate";
import { releaseOrderCoupon } from "@/lib/shop/checkout";
import { parseOrderId } from "@/lib/shop/orders";
import { getStripeClient, isStripeReady } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";

type Failure = "not_signed_in" | "not_found" | "already_paid" | "error";

async function ownOrder(rawId: string) {
  const id = parseOrderId(rawId);
  if (!id) return { failure: "not_found" as const };
  const supabase = await createClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  if (!supabase || !user) return { failure: "not_signed_in" as const };
  const { data: order } = await supabase
    .from("shop_orders")
    .select("id,status,stripe_session_id")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!order) return { failure: "not_found" as const };
  return { supabase, order, id };
}

/** Cancels an unpaid order: the Stripe session is closed first, so it can no longer be paid. */
export async function cancelOrder(
  rawId: string,
): Promise<{ ok: true } | { ok: false; reason: Failure }> {
  const found = await ownOrder(rawId);
  if (found.failure !== undefined) return { ok: false, reason: found.failure };
  const { supabase, order, id } = found;
  if (order.status === "paid") return { ok: false, reason: "already_paid" };
  if (order.status === "canceled") return { ok: true };

  if (order.stripe_session_id && isStripeReady()) {
    const stripe = getStripeClient();
    try {
      await stripe.checkout.sessions.expire(order.stripe_session_id);
    } catch {
      // Already finished or already expired: the session says which.
      const session = await stripe.checkout.sessions
        .retrieve(order.stripe_session_id)
        .catch(() => null);
      if (session?.status === "complete") return { ok: false, reason: "already_paid" };
    }
  }
  const { error } = await supabase.rpc("shop_cancel_my_order", { p_order_id: id });
  if (error) return { ok: false, reason: "error" };
  if (isStripeReady()) await releaseOrderCoupon(getStripeClient(), id);
  revalidatePage("/shop/orders");
  revalidatePage(`/shop/orders/${id}`);
  return { ok: true };
}

/** The address of the payment page of an unpaid order, if its Stripe session is still open. */
export async function resumePayment(
  rawId: string,
): Promise<{ ok: true; url: string } | { ok: false; reason: Failure | "expired" }> {
  const found = await ownOrder(rawId);
  if (found.failure !== undefined) return { ok: false, reason: found.failure };
  const { supabase, order, id } = found;
  if (order.status === "paid") return { ok: false, reason: "already_paid" };
  if (order.status !== "pending") return { ok: false, reason: "expired" };
  if (!order.stripe_session_id || !isStripeReady()) return { ok: false, reason: "error" };

  const session = await getStripeClient()
    .checkout.sessions.retrieve(order.stripe_session_id)
    .catch(() => null);
  if (session?.status === "open" && session.url) return { ok: true, url: session.url };
  if (session?.status === "complete") return { ok: false, reason: "already_paid" };
  // The session ran out: give the stock back and let the shopper start again.
  await supabase.rpc("shop_cancel_my_order", { p_order_id: id });
  await releaseOrderCoupon(getStripeClient(), id);
  revalidatePage("/shop/orders");
  revalidatePage(`/shop/orders/${id}`);
  return { ok: false, reason: "expired" };
}
