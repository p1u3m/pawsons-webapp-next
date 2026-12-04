import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import {
  AdminHeader,
  NotFoundPanel,
  StatusBadge,
  adminCard,
  listHref,
} from "@/components/admin/admin-ui";
import { CopyButton } from "@/components/admin/copy-button";
import { CancelOrderButton, RefundButton, ShipForm } from "@/components/admin/order-controls";
import { requireAdmin } from "@/lib/admin/auth";
import { adminEventLabel, orderBadge } from "@/lib/admin/orders";
import { formatBaht } from "@/lib/shop/money";
import { addressLines, formatDateTime, parseOrderId, shortOrderId } from "@/lib/shop/orders";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const id = parseOrderId((await params).id);
  return { title: id ? `ออเดอร์ #${shortOrderId(id)}` : "ออเดอร์" };
}

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  const id = parseOrderId((await params).id);
  const [{ data: order }, { data: items }, { data: events }] = id
    ? await Promise.all([
        supabase.from("shop_orders").select("*").eq("id", id).maybeSingle(),
        supabase
          .from("shop_order_items")
          .select("product_slug,title,unit_price_satang,quantity")
          .eq("order_id", id)
          .order("id"),
        supabase
          .from("shop_order_events")
          .select("id,kind,actor,created_at")
          .eq("order_id", id)
          .order("created_at"),
      ])
    : [{ data: null }, { data: null }, { data: null }];

  if (!order) {
    return (
      <NotFoundPanel
        title="ไม่พบออเดอร์นี้"
        back={{ href: "/admin/orders", label: "ออเดอร์ทั้งหมด" }}
      />
    );
  }

  const badge = orderBadge(order.status, order.fulfillment_status);
  const address = addressLines(order.shipping_address);
  // What goes on the parcel: name, phone and address, ready to paste into the courier's form.
  const shipTo = [order.customer_name, order.phone, ...address].filter((line): line is string =>
    Boolean(line),
  );
  const section = `${adminCard} grid content-start gap-3`;
  const heading = "text-base font-semibold";

  return (
    <>
      <AdminHeader
        title={`ออเดอร์ #${shortOrderId(order.id)}`}
        description={`สั่งเมื่อ ${formatDateTime(order.created_at)}`}
        back={{ href: "/admin/orders", label: "ออเดอร์ทั้งหมด" }}
        badge={
          <span data-testid="order-badge">
            <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
          </span>
        }
        action={
          order.status === "paid" ? (
            <RefundButton
              orderId={order.id}
              amountLabel={formatBaht(order.total_satang)}
              shipped={order.fulfillment_status === "shipped"}
            />
          ) : null
        }
      />
      {order.status === "refunded" ? (
        <p className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          คืนเงิน {formatBaht(order.refunded_satang ?? order.total_satang)} แล้ว
          {order.refunded_at ? ` เมื่อ ${formatDateTime(order.refunded_at)}` : ""} ไม่ต้องส่งของ
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
        <div className="grid content-start gap-4">
          <section className={section} aria-labelledby="items">
            <h2 id="items" className={heading}>
              รายการสินค้า
            </h2>
            <ul className="grid gap-2 text-sm">
              {(items ?? []).map((item) => (
                <li key={item.product_slug} className="flex items-center justify-between gap-3">
                  <span>
                    <Link
                      href={`/admin/products/${item.product_slug}`}
                      className="inline-flex min-h-9 items-center underline md:min-h-0"
                    >
                      {item.title}
                    </Link>{" "}
                    <span className="text-muted-foreground">x {item.quantity}</span>
                  </span>
                  <span>{formatBaht(item.unit_price_satang * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="grid gap-1 border-t border-border pt-3 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">รวมสินค้า</dt>
                <dd>{formatBaht(order.subtotal_satang)}</dd>
              </div>
              {order.discount_satang > 0 ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">ส่วนลด {order.discount_code ?? ""}</dt>
                  <dd>-{formatBaht(order.discount_satang)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-3 font-semibold">
                <dt>ยอดชำระ</dt>
                <dd>{formatBaht(order.total_satang)}</dd>
              </div>
            </dl>
          </section>

          {order.status === "paid" ? (
            <section className={section} aria-labelledby="shipping">
              <h2 id="shipping" className={heading}>
                การจัดส่ง
              </h2>
              <div className="grid gap-3 rounded-lg bg-muted p-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">ส่งถึง</p>
                  {shipTo.map((line, index) => (
                    <span key={index} className="block">
                      {line}
                    </span>
                  ))}
                </div>
                {shipTo.length > 0 ? (
                  <div>
                    <CopyButton text={shipTo.join("\n")} label="คัดลอกชื่อและที่อยู่" />
                  </div>
                ) : null}
              </div>
              <ShipForm
                orderId={order.id}
                carrier={order.carrier}
                tracking={order.tracking_number}
                shipped={order.fulfillment_status === "shipped"}
              />
            </section>
          ) : null}

          {order.status === "pending" ? (
            <section className={section} aria-labelledby="cancel">
              <h2 id="cancel" className={heading}>
                ยังไม่ชำระเงิน
              </h2>
              <p className="text-sm text-muted-foreground">
                ออเดอร์ที่ค้างเกิน 1 ชั่วโมงจะยกเลิกเองอยู่แล้ว ยกเลิกเองได้ถ้าลูกค้าขอ
              </p>
              <CancelOrderButton orderId={order.id} />
            </section>
          ) : null}
        </div>

        <div className="grid content-start gap-4">
          <section className={section} aria-labelledby="customer">
            <h2 id="customer" className={heading}>
              ลูกค้า
            </h2>
            <dl className="grid gap-2 text-sm break-words">
              <div>
                <dt className="text-muted-foreground">ชื่อ</dt>
                <dd>{order.customer_name ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">อีเมล</dt>
                <dd className="break-all">
                  {order.email ? (
                    <>
                      <a
                        href={`mailto:${order.email}`}
                        className="inline-flex min-h-9 items-center underline md:min-h-0"
                      >
                        {order.email}
                      </a>
                      <Link
                        href={listHref("/admin/orders", { status: "all", q: order.email })}
                        className="mt-1 flex min-h-9 w-fit items-center gap-1 text-sm font-medium text-foreground underline-offset-2 hover:underline"
                      >
                        ออเดอร์ทั้งหมดของลูกค้านี้ <ArrowRightIcon aria-hidden="true" />
                      </Link>
                    </>
                  ) : (
                    "-"
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">โทร</dt>
                <dd>
                  {order.phone ? (
                    <a
                      href={`tel:${order.phone}`}
                      className="inline-flex min-h-9 items-center underline md:min-h-0"
                    >
                      {order.phone}
                    </a>
                  ) : (
                    "-"
                  )}
                </dd>
              </div>
              {/* A paid order shows the address in the shipping box instead. */}
              {order.status !== "paid" ? (
                <div>
                  <dt className="text-muted-foreground">ที่อยู่จัดส่ง</dt>
                  <dd>
                    {address.length > 0
                      ? address.map((line, index) => (
                          <span key={index} className="block">
                            {line}
                          </span>
                        ))
                      : "-"}
                  </dd>
                </div>
              ) : null}
            </dl>
          </section>

          <section className={section} aria-labelledby="history">
            <h2 id="history" className={heading}>
              ประวัติ
            </h2>
            <ol className="grid gap-2 text-sm">
              {(events ?? []).map((event) => (
                <li key={event.id} className="grid">
                  <span>{adminEventLabel(event.kind, event.actor)}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(event.created_at)}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  );
}
