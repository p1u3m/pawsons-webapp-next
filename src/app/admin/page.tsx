import Link from "next/link";
import { AdminHeader, EmptyRows, adminCard, adminTable } from "@/components/admin/admin-ui";
import { requireAdmin } from "@/lib/admin/auth";
import { formatBaht } from "@/lib/shop/money";
import { formatDateTime, shortOrderId } from "@/lib/shop/orders";
import { cn } from "@/lib/utils";

export const metadata = { title: "ภาพรวม" };

type Overview = {
  to_ship: number;
  pending: number;
  revenue_30d_satang: number;
  paid_30d: number;
  members: number;
  members_30d: number;
  low_stock: number;
  sold_out: number;
  posts_no_picture: number;
};

const number = new Intl.NumberFormat("th-TH");

export default async function AdminOverview() {
  const { supabase } = await requireAdmin();
  const [{ data, error }, { data: toShip }] = await Promise.all([
    supabase.rpc("admin_overview"),
    supabase
      .from("shop_orders")
      .select("id,customer_name,email,total_satang,paid_at")
      .eq("status", "paid")
      .eq("fulfillment_status", "unfulfilled")
      .order("paid_at", { ascending: true })
      .limit(5),
  ]);
  if (error || !data) throw new Error("overview unavailable");
  const o = data as Overview;

  const stats = [
    {
      key: "to_ship",
      label: "รอจัดส่ง",
      value: number.format(o.to_ship),
      href: "/admin/orders?status=to_ship",
      alert: o.to_ship > 0,
    },
    {
      key: "pending",
      label: "รอชำระเงิน",
      value: number.format(o.pending),
      href: "/admin/orders?status=pending",
    },
    {
      key: "revenue",
      label: "ยอดขาย 30 วัน",
      value: formatBaht(o.revenue_30d_satang),
      note: `${number.format(o.paid_30d)} ออเดอร์`,
      href: "/admin/orders?status=paid",
    },
    {
      key: "members",
      label: "สมาชิก",
      value: number.format(o.members),
      note: `ใหม่ 30 วัน ${number.format(o.members_30d)} คน`,
      href: "/admin/members",
    },
    {
      key: "stock",
      label: "สินค้าใกล้หมด",
      value: number.format(o.low_stock),
      note: `หมดแล้ว ${number.format(o.sold_out)} รายการ`,
      href: "/admin/products?stock=low",
      alert: o.sold_out > 0,
    },
    {
      key: "pictures",
      label: "โพสต์ที่ยังไม่มีรูป",
      value: number.format(o.posts_no_picture),
      href: "/admin/contents?picture=none",
    },
  ];

  return (
    <>
      <AdminHeader title="ภาพรวม" description="สิ่งที่ต้องทำวันนี้และตัวเลขสำคัญของร้าน" />
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {stats.map((stat) => (
          <li key={stat.key}>
            <Link
              href={stat.href}
              data-testid={`stat-${stat.key}`}
              className={cn(
                adminCard,
                "grid h-full gap-1 hover:border-line-strong focus-visible:outline-2 focus-visible:outline-ink",
                stat.alert && "border-amber bg-dandelion",
              )}
            >
              <span className="text-body-sm text-ink-muted">{stat.label}</span>
              <span className="text-title font-bold">{stat.value}</span>
              {stat.note ? <span className="text-caption text-ink-muted">{stat.note}</span> : null}
            </Link>
          </li>
        ))}
      </ul>

      <section className="grid gap-3" aria-labelledby="to-ship">
        <div className="flex items-center justify-between gap-3">
          <h2 id="to-ship" className="text-lead font-bold">
            ออเดอร์ที่รอจัดส่ง
          </h2>
          <Link
            href="/admin/orders?status=to_ship"
            className="text-body-sm text-ink-muted underline"
          >
            ดูทั้งหมด
          </Link>
        </div>
        {toShip && toShip.length > 0 ? (
          <div className={adminCard}>
            <table className={adminTable}>
              <thead>
                <tr>
                  <th>ออเดอร์</th>
                  <th>ลูกค้า</th>
                  <th>ยอด</th>
                  <th>ชำระเมื่อ</th>
                </tr>
              </thead>
              <tbody>
                {toShip.map((order) => (
                  <tr key={order.id}>
                    <td data-label="ออเดอร์">
                      <Link href={`/admin/orders/${order.id}`} className="font-semibold underline">
                        #{shortOrderId(order.id)}
                      </Link>
                    </td>
                    <td data-label="ลูกค้า">{order.customer_name ?? order.email ?? "-"}</td>
                    <td data-label="ยอด">{formatBaht(order.total_satang)}</td>
                    <td data-label="ชำระเมื่อ">
                      {order.paid_at ? formatDateTime(order.paid_at) : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyRows>ไม่มีออเดอร์ค้างส่ง</EmptyRows>
        )}
      </section>
    </>
  );
}
