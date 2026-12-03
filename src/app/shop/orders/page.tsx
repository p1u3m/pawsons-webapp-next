import Link from "next/link";
import { Page, PageHeader } from "@/components/layout/page-layout";
import { pillButton } from "@/components/pill-button";
import { OrderStatusPill } from "@/components/shop/order-status";
import { SignInPrompt } from "@/components/shop/sign-in-prompt";
import { formatBaht } from "@/lib/shop/money";
import { ORDERS_PER_PAGE, formatDateTime, parseListPage, shortOrderId } from "@/lib/shop/orders";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "ออเดอร์ของฉัน" };

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const page = parseListPage((await searchParams).page);
  const from = (page - 1) * ORDERS_PER_PAGE;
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
            // RLS lets admins read every order: name the owner so this stays "my" orders.
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            // One extra row tells us whether an older page exists.
            .range(from, from + ORDERS_PER_PAGE)
        ).data
      : null;

  const shown = orders ? orders.slice(0, ORDERS_PER_PAGE) : null;
  const hasOlder = (orders?.length ?? 0) > ORDERS_PER_PAGE;
  const hrefFor = (n: number) => (n <= 1 ? "/shop/orders" : `/shop/orders?page=${n}`);

  return (
    <Page width="narrow" className="md:gap-8">
      <PageHeader
        eyebrow="ร้านค้า"
        emoji="package"
        title="ออเดอร์ของฉัน"
        lead="ของที่สั่งทั้งหมด แตะที่ออเดอร์เพื่อดูสถานะและที่อยู่จัดส่ง"
      />
      {!user ? (
        <SignInPrompt next="/shop/orders" />
      ) : !shown || shown.length === 0 ? (
        <div className="grid justify-items-center gap-3 rounded-card-sm bg-paper-soft px-6 py-12 text-center">
          <p className="text-lead font-semibold">ยังไม่มีออเดอร์</p>
          <p className="text-body-sm text-ink-muted">ของที่สั่งแล้วจะมาอยู่ที่นี่</p>
          <Link href="/shop" className={pillButton({ variant: "secondary", size: "sm" })}>
            ไปเลือกของ
          </Link>
        </div>
      ) : (
        <ul className="grid gap-3">
          {shown.map((order) => (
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
      {shown && shown.length > 0 && (page > 1 || hasOlder) ? (
        <nav aria-label="หน้าออเดอร์" className="flex flex-wrap justify-between gap-3">
          {page > 1 ? (
            <Link
              href={hrefFor(page - 1)}
              className={pillButton({ variant: "secondary", size: "sm" })}
            >
              ออเดอร์ที่ใหม่กว่า
            </Link>
          ) : (
            <span />
          )}
          {hasOlder ? (
            <Link
              href={hrefFor(page + 1)}
              className={pillButton({ variant: "secondary", size: "sm" })}
            >
              ออเดอร์ที่เก่ากว่า
            </Link>
          ) : null}
        </nav>
      ) : null}
    </Page>
  );
}
