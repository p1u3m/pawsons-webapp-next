import type { SupabaseClient } from "@supabase/supabase-js";
import { releaseOrderCoupon } from "@/lib/shop/checkout";
import { handleStripeEvent, type MarkPaidResult, type WebhookDeps } from "@/lib/shop/webhook";
import { getStripeClient, isStripeReady } from "@/lib/stripe/server";
import { createServiceClient } from "@/lib/supabase/service";
import type { Database } from "@/lib/supabase/database.types";

export const runtime = "nodejs";

function depsFor(db: SupabaseClient<Database>): WebhookDeps {
  return {
    async markPaid(args) {
      const { data, error } = await db.rpc("shop_mark_paid", {
        p_order_id: args.orderId,
        p_session_id: args.sessionId,
        p_amount_total: args.amountTotal,
        p_email: args.email ?? undefined,
        p_name: args.name ?? undefined,
        p_phone: args.phone ?? undefined,
        p_address: args.address ?? undefined,
      });
      if (error || typeof data !== "string") throw new Error("shop_mark_paid failed");
      return data as MarkPaidResult;
    },
    async expire(orderId, sessionId) {
      const { data, error } = await db.rpc("shop_expire_order", {
        p_order_id: orderId,
        p_session_id: sessionId,
      });
      if (error) throw new Error("shop_expire_order failed");
      if (data === true) await releaseOrderCoupon(getStripeClient(), orderId);
      return data === true;
    },
  };
}

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!isStripeReady() || !secret) {
    return Response.json({ error: "Webhook unavailable" }, { status: 503 });
  }
  const signature = request.headers.get("stripe-signature");
  if (!signature) return Response.json({ error: "Missing signature" }, { status: 400 });

  let event;
  try {
    event = getStripeClient().webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  const db = createServiceClient();
  if (!db) return Response.json({ error: "Webhook unavailable" }, { status: 503 });
  try {
    const outcome = await handleStripeEvent(event, depsFor(db));
    return Response.json(outcome.body, { status: outcome.status });
  } catch {
    // The database could not be reached: Stripe will send the event again.
    return Response.json({ error: "Order update failed" }, { status: 500 });
  }
}
