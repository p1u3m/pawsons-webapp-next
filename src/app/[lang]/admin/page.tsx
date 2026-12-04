import Link from "next/link";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  ImageIcon,
  PackageIcon,
  TruckIcon,
} from "@phosphor-icons/react/ssr";
import {
  AdminHeader,
  MobileRow,
  MobileRows,
  adminCard,
  adminTable,
  tableCard,
} from "@/components/admin/admin-ui";
import { requireAdmin } from "@/lib/admin/auth";
import { formatBaht } from "@/lib/shop/money";
import { formatDateTime, shortOrderId } from "@/lib/shop/orders";
import { cn } from "@/lib/utils";

// A page next to its layout does not get the layout's title template, so it spells it out.
export const metadata = { title: { absolute: "ภาพรวม | Pawsons Admin" } };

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

  // Things that wait on someone, most urgent first. Zero means done, shown quietly.
  const tasks = [
    {
      key: "to_ship",
      icon: TruckIcon,
      label: "ออเดอร์รอจัดส่ง",
      count: o.to_ship,
      href: "/admin/orders?status=to_ship",
    },
    {
      key: "stock",
      icon: PackageIcon,
      label: "สินค้าใกล้หมดหรือหมดแล้ว",
      count: o.low_stock + o.sold_out,
      href: "/admin/products?show=low",
    },
    {
      key: "pending",
      icon: ClockIcon,
      label: "ออเดอร์รอชำระเงิน",
      count: o.pending,
      href: "/admin/orders?status=pending",
      note: "ยกเลิกเองเมื่อเกิน 1 ชั่วโมง",
    },
    {
      key: "pictures",
      icon: ImageIcon,
      label: "โพสต์ที่ยังไม่มีรูป",
      count: o.posts_no_picture,
      href: "/admin/contents?picture=none",
    },
  ];
  const figures = [
    {
      key: "revenue",
      label: "ยอดขาย 30 วัน",
      value: formatBaht(o.revenue_30d_satang),
      note: `${number.format(o.paid_30d)} ออเดอร์ที่ชำระแล้ว`,
    },
    {
      key: "members",
      label: "สมาชิก",
      value: number.format(o.members),
      note: `ใหม่ใน 30 วัน ${number.format(o.members_30d)} คน`,
    },
  ];

  return (
    <>
      <AdminHeader title="ภาพรวม" description="สิ่งที่รอคุณอยู่ และตัวเลขของร้านใน 30 วัน" />

      <section aria-labelledby="tasks" className="grid gap-3">
        <h2 id="tasks" className="text-base font-semibold">
          ต้องทำ
        </h2>
        <ul className="grid gap-2 md:grid-cols-2">
          {tasks.map((task) => {
            const Icon = task.icon;
            const waiting = task.count > 0;
            return (
              <li key={task.key}>
                <Link
                  href={task.href}
                  data-testid={`stat-${task.key}`}
                  className={cn(
                    "flex min-h-18 items-center gap-3 rounded-lg border p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    waiting
                      ? "border-amber-300 bg-amber-50 hover:border-amber-400"
                      : "border-border bg-card hover:border-input",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-full",
                      waiting ? "bg-card text-amber-700" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {waiting ? (
                      <Icon aria-hidden="true" className="size-5" weight="bold" />
                    ) : (
                      <CheckCircleIcon aria-hidden="true" className="size-5 text-emerald-700" />
                    )}
                  </span>
                  <span className="grid min-w-0 flex-1">
                    <span className="text-sm font-semibold text-foreground">{task.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {waiting ? (task.note ?? "แตะเพื่อดูรายการ") : "เรียบร้อย ไม่มีค้าง"}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "text-2xl font-semibold tracking-tight tabular-nums",
                      waiting ? "text-amber-700" : "text-muted-foreground/70",
                    )}
                  >
                    {number.format(task.count)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="figures" className="grid gap-3">
        <h2 id="figures" className="text-base font-semibold">
          ตัวเลขร้าน
        </h2>
        <dl className="grid grid-cols-2 gap-2">
          {figures.map((figure) => (
            <div
              key={figure.key}
              data-testid={`stat-${figure.key}`}
              className={cn(adminCard, "grid gap-1")}
            >
              <dt className="text-sm text-muted-foreground">{figure.label}</dt>
              <dd className="text-2xl font-semibold tracking-tight tabular-nums">{figure.value}</dd>
              <dd className="text-xs text-muted-foreground">{figure.note}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="grid gap-3" aria-labelledby="to-ship">
        <div className="flex items-center justify-between gap-3">
          <h2 id="to-ship" className="text-base font-semibold">
            ส่งก่อน (รอนานที่สุด)
          </h2>
          <Link
            href="/admin/orders?status=to_ship"
            className="flex h-9 items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            ดูทั้งหมด <ArrowRightIcon aria-hidden="true" />
          </Link>
        </div>
        {toShip && toShip.length > 0 ? (
          <>
            <div className={tableCard}>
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
                      <td>
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-semibold text-foreground underline-offset-2 hover:underline"
                        >
                          #{shortOrderId(order.id)}
                        </Link>
                      </td>
                      <td>{order.customer_name ?? order.email ?? "-"}</td>
                      <td>{formatBaht(order.total_satang)}</td>
                      <td>{order.paid_at ? formatDateTime(order.paid_at) : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <MobileRows>
              {toShip.map((order) => (
                <MobileRow
                  key={order.id}
                  href={`/admin/orders/${order.id}`}
                  title={`#${shortOrderId(order.id)}`}
                  meta={[
                    order.customer_name ?? order.email,
                    order.paid_at && formatDateTime(order.paid_at),
                  ]}
                  aside={formatBaht(order.total_satang)}
                />
              ))}
            </MobileRows>
          </>
        ) : (
          <p className={cn(adminCard, "flex items-center gap-2 text-sm text-muted-foreground")}>
            <CheckCircleIcon aria-hidden="true" className="size-5 text-emerald-700" />
            ส่งครบทุกออเดอร์แล้ว
          </p>
        )}
      </section>
    </>
  );
}
