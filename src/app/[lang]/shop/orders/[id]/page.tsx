import { notFound } from "next/navigation";
import { BackButton } from "@/components/paper-ui";
import { OrderActions } from "@/components/shop/order-actions";
import { OrderStatusPill } from "@/components/shop/order-status";
import { SignInPrompt } from "@/components/shop/sign-in-prompt";
import { formatBaht } from "@/lib/shop/money";
import {
  addressLines,
  eventLabel,
  formatDateTime,
  parseOrderId,
  paymentDeadlineNote,
  shortOrderId,
} from "@/lib/shop/orders";
import { createClient } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  return { title: (await getT()).tr("ออเดอร์", "Order") };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = parseOrderId((await params).id);
  if (!id) notFound();
  const { lang, tr } = await getT();

  const supabase = await createClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  const shell = (children: React.ReactNode) => (
    <div className="wrap page-top pb-16">
      <BackButton href="/shop/orders" label={tr("กลับไปออเดอร์ของฉัน", "Back to my orders")} />
      <div className="mx-auto grid max-w-[720px] gap-6">{children}</div>
    </div>
  );
  if (!supabase || !user) return shell(<SignInPrompt next={`/shop/orders/${id}`} />);

  // Only the signed-in member's own order: RLS also lets admins read every order, so the owner is named.
  const [{ data: order }, { data: items }, { data: events }] = await Promise.all([
    supabase.from("shop_orders").select("*").eq("id", id).eq("user_id", user.id).maybeSingle(),
    supabase
      .from("shop_order_items")
      .select("product_slug,title,unit_price_satang,quantity")
      .eq("order_id", id)
      .order("id"),
    supabase
      .from("shop_order_events")
      .select("kind,created_at")
      .eq("order_id", id)
      .order("created_at"),
  ]);
  if (!order) notFound();

  const address = addressLines(order.shipping_address);
  const history = (events ?? []).flatMap((event) => {
    const label = eventLabel(event.kind, lang);
    return label ? [{ label, at: event.created_at }] : [];
  });
  const card = "grid gap-3 rounded-card-sm bg-cream p-4 md:p-5";

  return shell(
    <>
      <header className="grid gap-2">
        <h1 className="text-[clamp(28px,3.6vw,40px)] leading-[1.25]">
          {tr("ออเดอร์", "Order")} #{shortOrderId(order.id)}
        </h1>
        <div className="flex flex-wrap items-center gap-3 text-body-sm text-ink-muted">
          <OrderStatusPill status={order.status} fulfillment={order.fulfillment_status} />
          <span>{formatDateTime(order.created_at, lang)}</span>
        </div>
      </header>

      {order.status === "pending" ? (
        <>
          <p
            data-testid="pay-deadline"
            className="rounded-card-sm bg-amber/25 p-4 text-body text-amber-ink"
          >
            {paymentDeadlineNote(order.created_at, new Date(), lang)}
          </p>
          <OrderActions orderId={order.id} />
        </>
      ) : null}

      <section className={card} aria-labelledby="order-items">
        <h2 id="order-items" className="text-title">
          {tr("รายการ", "Items")}
        </h2>
        <ul className="grid gap-2">
          {(items ?? []).map((item) => (
            <li key={item.product_slug} className="flex justify-between gap-3 text-body">
              <span className="min-w-0 wrap-break-word">
                {item.title} × {item.quantity}
              </span>
              <span className="shrink-0 font-semibold">
                {formatBaht(item.unit_price_satang * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="grid gap-2 border-t border-line pt-3 text-body">
          <div className="flex justify-between gap-3">
            <dt>{tr("ยอดสินค้า", "Subtotal")}</dt>
            <dd>{formatBaht(order.subtotal_satang)}</dd>
          </div>
          {order.discount_satang > 0 ? (
            <div className="flex justify-between gap-3 text-green-ink">
              <dt>
                {tr("ส่วนลด", "Discount")} ({order.discount_code})
              </dt>
              <dd>-{formatBaht(order.discount_satang)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-3">
            <dt>{tr("ค่าส่ง", "Shipping")}</dt>
            <dd>{tr("ส่งฟรี", "Free")}</dd>
          </div>
          <div className="flex justify-between gap-3 text-lead font-bold">
            <dt>{tr("ยอดสุทธิ", "Total")}</dt>
            <dd data-testid="order-total">{formatBaht(order.total_satang)}</dd>
          </div>
        </dl>
      </section>

      {address.length > 0 || order.customer_name ? (
        <section className={card} aria-labelledby="order-ship">
          <h2 id="order-ship" className="text-title">
            {tr("จัดส่งถึง", "Ship to")}
          </h2>
          <p className="grid gap-1 text-body">
            {order.customer_name ? (
              <span className="font-semibold">{order.customer_name}</span>
            ) : null}
            {order.phone ? <span>{order.phone}</span> : null}
            {/* The index is the key: two lines of one address can read the same ("test", "test"). */}
            {address.map((line, i) => (
              <span key={i}>{line}</span>
            ))}
          </p>
          {order.tracking_number ? (
            <p className="text-body-sm text-ink-muted">
              {tr("พัสดุ", "Parcel")}: {order.carrier ? `${order.carrier} ` : ""}
              {order.tracking_number}
            </p>
          ) : null}
        </section>
      ) : null}

      <section className={card} aria-labelledby="order-history">
        <h2 id="order-history" className="text-title">
          {tr("ความคืบหน้า", "Progress")}
        </h2>
        <ol className="grid gap-1 text-body-sm">
          {history.map((event, i) => (
            <li key={i} className="flex justify-between gap-3">
              <span className="font-semibold">{event.label}</span>
              <span className="text-ink-muted">{formatDateTime(event.at, lang)}</span>
            </li>
          ))}
        </ol>
      </section>
    </>,
  );
}
