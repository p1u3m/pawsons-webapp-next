"use server";

import { headers } from "next/headers";
import { originFromHeaders } from "@/lib/auth/origin";
import { parseCart } from "@/lib/shop/cart";
import { createOrderSession } from "@/lib/shop/checkout";
import { parseCode } from "@/lib/shop/discounts";
import type { CheckoutResult } from "@/lib/shop/types";
import { getStripeClient, isStripeReady, stripeMode } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Places the order for the signed-in member and opens Stripe Checkout for it. Nothing is
 * charged here: any failure after the order exists cancels it, which gives the stock and the
 * code use back.
 */
export async function startCheckout(input: {
  items: unknown;
  code?: unknown;
}): Promise<CheckoutResult> {
  if (!isStripeReady()) return { ok: false, reason: "not_ready" };
  const items = parseCart(input.items);
  if (items.length === 0) return { ok: false, reason: "empty" };
  const code = parseCode(input.code);
  if (code.kind === "bad") return { ok: false, reason: "invalid_code" };

  const supabase = await createClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  if (!supabase || !user) return { ok: false, reason: "not_signed_in" };

  // STRIPE_MODE and the database's live flag are two switches: sell nothing while they disagree.
  const { data: dbLive, error: modeError } = await supabase.rpc("shop_is_live");
  if (modeError || dbLive !== (stripeMode() === "live")) return { ok: false, reason: "not_ready" };

  const { data: orderId, error } = await supabase.rpc("shop_place_order", {
    p_items: items,
    p_code: code.kind === "ok" ? code.code : undefined,
  });
  if (error || typeof orderId !== "string") {
    if (error?.message === "invalid_code") return { ok: false, reason: "invalid_code" };
    if (error?.message === "unavailable") return { ok: false, reason: "unavailable" };
    if (error?.message === "too_many_pending") return { ok: false, reason: "too_many_pending" };
    return { ok: false, reason: "error" };
  }

  const stripe = getStripeClient();
  let sessionId: string | null = null;
  let couponId: string | null = null;
  try {
    const [{ data: order }, { data: lines }] = await Promise.all([
      supabase
        .from("shop_orders")
        .select("id,user_id,email,subtotal_satang,discount_satang,discount_code,total_satang")
        .eq("id", orderId)
        .single(),
      supabase
        .from("shop_order_items")
        .select("title,unit_price_satang,quantity")
        .eq("order_id", orderId),
    ]);
    if (!order || !lines?.length) throw new Error("order not readable");
    const origin = originFromHeaders(await headers(), "http://localhost:3000");
    const created = await createOrderSession(stripe, {
      order,
      lines,
      origin,
      testMode: stripeMode() === "sandbox",
    });
    sessionId = created.session.id;
    couponId = created.couponId;
    if (!created.session.url) throw new Error("no checkout url");
    const { data: attached, error: attachError } = await supabase.rpc("shop_attach_session", {
      p_order_id: orderId,
      p_session_id: created.session.id,
      p_url: created.session.url,
    });
    if (attachError || !attached) throw new Error("could not attach the session");
    return { ok: true, url: created.session.url, orderId };
  } catch {
    // Never leave a payable session pointing at a cancelled order.
    if (sessionId) await stripe.checkout.sessions.expire(sessionId).catch(() => {});
    if (couponId) await stripe.coupons.del(couponId).catch(() => {});
    await supabase.rpc("shop_cancel_my_order", { p_order_id: orderId });
    return { ok: false, reason: "stripe_error" };
  }
}
