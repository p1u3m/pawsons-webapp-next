import Link from "next/link";
import { DownloadSimpleIcon } from "@phosphor-icons/react/ssr";
import {
  AdminHeader,
  AdminPager,
  EmptyRows,
  MobileRow,
  MobileRows,
  FilterTabs,
  SearchBox,
  StatusBadge,
  adminButton,
  adminCard,
  adminTable,
  listHref,
  pageParam,
  textParam,
  wideOnly,
  NoMatches,
} from "@/components/admin/admin-ui";
import { requireAdmin } from "@/lib/admin/auth";
import { ORDER_FILTERS, orderBadge, orderConditions, parseOrderFilter } from "@/lib/admin/orders";
import { formatBaht } from "@/lib/shop/money";
import { cn } from "@/lib/utils";
import { ORDERS_PER_PAGE, formatDateTime, shortOrderId } from "@/lib/shop/orders";

export const metadata = { title: "ออเดอร์" };

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminOrders({ searchParams }: { searchParams: Search }) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const status = parseOrderFilter(textParam(params.status));
  const q = textParam(params.q).slice(0, 80);
  const page = pageParam(params.page);
  const from = (page - 1) * ORDERS_PER_PAGE;

  let query = supabase
    .from("shop_orders")
    .select("id,status,fulfillment_status,customer_name,email,total_satang,created_at", {
      count: "exact",
    });
  const where = orderConditions(status, q);
  if (where.status) query = query.eq("status", where.status);
  if (where.fulfillment) query = query.eq("fulfillment_status", where.fulfillment);
  if (where.or) query = query.or(where.or);
  const {
    data: orders,
    count,
    error,
  } = await query
    .order("created_at", { ascending: where.oldestFirst })
    .range(from, from + ORDERS_PER_PAGE - 1);
  if (error) throw new Error("orders unavailable");
  const pages = Math.max(1, Math.ceil((count ?? 0) / ORDERS_PER_PAGE));
  // How many orders each tab holds (with the same search), so the tabs say where work waits.
  const counts = await Promise.all(
    ORDER_FILTERS.map(async (f) => {
      const w = orderConditions(f.value, q);
      let c = supabase.from("shop_orders").select("id", { count: "exact", head: true });
      if (w.status) c = c.eq("status", w.status);
      if (w.fulfillment) c = c.eq("fulfillment_status", w.fulfillment);
      if (w.or) c = c.or(w.or);
      return (await c).count ?? 0;
    }),
  );
  const tabs = ORDER_FILTERS.map((f, i) => ({
    ...f,
    count: counts[i],
    href: listHref("/admin/orders", { status: f.value, q }),
  }));
  const clearHref = listHref("/admin/orders", { status });

  return (
    <>
      <AdminHeader
        title="ออเดอร์"
        description={`${count ?? 0} รายการ`}
        action={
          // A plain link: the browser downloads the file the route sends.
          (count ?? 0) > 0 ? (
            <a
              href={listHref("/admin/orders/export", { status, q })}
              className={adminButton("secondary")}
            >
              <DownloadSimpleIcon aria-hidden="true" /> ส่งออก CSV
            </a>
          ) : null
        }
      />
      <div className="grid gap-3">
        <FilterTabs label="สถานะออเดอร์" items={tabs} current={status} />
        <SearchBox
          label="ค้นหาอีเมลหรือชื่อลูกค้า"
          defaultValue={q}
          keep={{ status }}
          clearHref={clearHref}
        />
      </div>
      {orders && orders.length > 0 ? (
        <>
          <div className={cn(adminCard, wideOnly)}>
            <table className={adminTable}>
              <thead>
                <tr>
                  <th>ออเดอร์</th>
                  <th>ลูกค้า</th>
                  <th>ยอด</th>
                  <th>สถานะ</th>
                  <th>สั่งเมื่อ</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const badge = orderBadge(order.status, order.fulfillment_status);
                  return (
                    <tr key={order.id}>
                      <td>
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-semibold text-ink underline-offset-2 hover:underline"
                        >
                          #{shortOrderId(order.id)}
                        </Link>
                      </td>
                      <td className="break-all">{order.customer_name ?? order.email ?? "-"}</td>
                      <td>{formatBaht(order.total_satang)}</td>
                      <td>
                        <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
                      </td>
                      <td>{formatDateTime(order.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <MobileRows>
            {orders.map((order) => {
              const badge = orderBadge(order.status, order.fulfillment_status);
              return (
                <MobileRow
                  key={order.id}
                  href={`/admin/orders/${order.id}`}
                  title={`#${shortOrderId(order.id)}`}
                  meta={[order.customer_name ?? order.email, formatDateTime(order.created_at)]}
                  aside={
                    <>
                      <span>{formatBaht(order.total_satang)}</span>
                      <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
                    </>
                  }
                />
              );
            })}
          </MobileRows>
        </>
      ) : q ? (
        <NoMatches what="ออเดอร์" q={q} clearHref={clearHref} />
      ) : (
        <EmptyRows>ไม่มีออเดอร์ในหมวดนี้</EmptyRows>
      )}
      <AdminPager page={page} pages={pages} path="/admin/orders" params={{ status, q }} />
    </>
  );
}
