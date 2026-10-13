import Link from "next/link";
import { pillButton } from "@/components/pill-button";
import { OrderStatusPill } from "@/components/shop/order-status";
import { SignInPrompt } from "@/components/shop/sign-in-prompt";
import { formatBaht } from "@/lib/shop/money";
import { formatDateTime, shortOrderId } from "@/lib/shop/orders";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "ออเดอร์ของฉัน" };

export default async function Page() {
  const supabase = await createClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  const orders =
    supabase && user
      ? (
          await supabase
            .from("shop_orders")
            .select(
              "id,status,fulfillment_status,total_satang,created_at,shop_order_items(title,quantity)",
            )
            .order("created_at", { ascending: false })
        ).data
      : null;

  return (
    <div className="wrap grid gap-6 pt-6 pb-16 md:gap-8 md:pt-10">
      <h1 className="text-[clamp(32px,4.2vw,44px)]">ออเดอร์ของฉัน</h1>
      {!user ? (
        <SignInPrompt next="/shop/orders" />
      ) : !orders || orders.length === 0 ? (
        <div className="grid justify-items-center gap-3 rounded-card-sm bg-paper-soft px-6 py-12 text-center">
          <p className="text-lead font-semibold">ยังไม่มีออเดอร์</p>
          <p className="text-body-sm text-ink-muted">ของที่สั่งแล้วจะมาอยู่ที่นี่</p>
          <Link href="/shop" className={pillButton({ variant: "secondary", size: "sm" })}>
            ไปเลือกของ
          </Link>
        </div>
      ) : (
        <ul className="grid gap-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/shop/orders/${order.id}`}
                className="grid gap-2 rounded-card-sm bg-cream p-4 text-ink press-card [--depth:3px] md:grid-cols-[1fr_auto] md:items-center md:p-5"
              >
                <span className="grid gap-1">
                  <span className="text-body font-bold">ออเดอร์ #{shortOrderId(order.id)}</span>
                  <span className="text-body-sm text-ink-muted">
                    {formatDateTime(order.created_at)} ·{" "}
                    {order.shop_order_items.reduce((n, item) => n + item.quantity, 0)} ชิ้น
                  </span>
                </span>
                <span className="flex items-center justify-between gap-3 md:justify-end">
                  <OrderStatusPill status={order.status} fulfillment={order.fulfillment_status} />
                  <span className="text-body font-bold">{formatBaht(order.total_satang)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
