"use server";

import { revalidatePath } from "next/cache";
import { getAdmin } from "@/lib/admin/auth";
import { NO_ACCESS, textField, type FormState } from "@/lib/admin/form";
import { shipErrorMessage } from "@/lib/admin/orders";
import { releaseOrderCoupon } from "@/lib/shop/checkout";
import { parseOrderId } from "@/lib/shop/orders";
import { getStripeClient, isStripeReady } from "@/lib/stripe/server";

function revalidateOrder(id: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/shop/orders");
  revalidatePath(`/shop/orders/${id}`);
}

/** Saves the carrier and parcel number of a paid order (again, to correct them). */
export async function shipOrder(
  rawId: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: NO_ACCESS };
  const id = parseOrderId(rawId);
  if (!id) return { error: "ไม่พบออเดอร์นี้" };
  const { error } = await admin.supabase.rpc("admin_ship_order", {
    p_order_id: id,
    p_carrier: textField(form, "carrier") ?? "",
    p_tracking: textField(form, "tracking") ?? "",
  });
  if (error) return { error: shipErrorMessage(error.message) };
  revalidateOrder(id);
  return { ok: true, message: "บันทึกการจัดส่งแล้ว" };
}

/**
 * Cancels an unpaid order. The Stripe session is closed first so it can no longer be paid;
 * if Stripe says it was paid after all, the order stays and the webhook will mark it paid.
 */
export async function cancelOrderAsAdmin(
  rawId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, error: NO_ACCESS };
  const id = parseOrderId(rawId);
  if (!id) return { ok: false, error: "ไม่พบออเดอร์นี้" };
  const { data: order } = await admin.supabase
    .from("shop_orders")
    .select("status,stripe_session_id")
    .eq("id", id)
    .maybeSingle();
  if (!order) return { ok: false, error: "ไม่พบออเดอร์นี้" };
  if (order.status !== "pending") return { ok: false, error: "ยกเลิกได้เฉพาะออเดอร์ที่รอชำระเงิน" };

  if (order.stripe_session_id && isStripeReady()) {
    const stripe = getStripeClient();
    try {
      await stripe.checkout.sessions.expire(order.stripe_session_id);
    } catch {
      const session = await stripe.checkout.sessions
        .retrieve(order.stripe_session_id)
        .catch(() => null);
      if (session?.status === "complete") {
        return { ok: false, error: "ลูกค้าชำระเงินแล้ว ออเดอร์นี้จึงยกเลิกไม่ได้" };
      }
    }
  }
  const { error } = await admin.supabase.rpc("admin_cancel_order", { p_order_id: id });
  if (error) return { ok: false, error: "ยกเลิกไม่สำเร็จ ลองอีกครั้ง" };
  if (isStripeReady()) await releaseOrderCoupon(getStripeClient(), id);
  revalidateOrder(id);
  return { ok: true };
}
