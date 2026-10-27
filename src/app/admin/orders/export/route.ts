import { getAdmin } from "@/lib/admin/auth";
import { toCsv } from "@/lib/admin/csv";
import { orderBadge, orderConditions, parseOrderFilter } from "@/lib/admin/orders";
import { addressLines, shortOrderId } from "@/lib/shop/orders";

// More than a small shop sells in years; a bigger export would need paging.
const MAX_ROWS = 5000;

const bangkok = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Bangkok",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
/** "2026-10-27 19:22" in Thai time: sortable, and Excel reads it as a date. */
function stamp(iso: string | null) {
  return iso ? bangkok.format(new Date(iso)).replace(", ", " ") : "";
}
const baht = (satang: number) => (satang / 100).toFixed(2);

/** The orders of the list (same filter and search) as a CSV file, for accounts or the courier. */
export async function GET(request: Request) {
  // The proxy already turned away anyone else; this is the second lock.
  const admin = await getAdmin();
  if (!admin) return new Response("Not found", { status: 404 });

  const params = new URL(request.url).searchParams;
  const status = parseOrderFilter(params.get("status") ?? "");
  const q = (params.get("q") ?? "").trim().slice(0, 80);
  const where = orderConditions(status, q);

  let query = admin.supabase
    .from("shop_orders")
    .select(
      "id,created_at,paid_at,status,fulfillment_status,customer_name,email,phone,shipping_address," +
        "subtotal_satang,discount_satang,discount_code,total_satang,carrier,tracking_number," +
        "shop_order_items(title,quantity)",
    );
  if (where.status) query = query.eq("status", where.status);
  if (where.fulfillment) query = query.eq("fulfillment_status", where.fulfillment);
  if (where.or) query = query.or(where.or);
  const { data, error } = await query
    .order("created_at", { ascending: where.oldestFirst })
    .limit(MAX_ROWS);
  if (error) return new Response("Could not read the orders", { status: 500 });

  type Row = {
    id: string;
    created_at: string;
    paid_at: string | null;
    status: string;
    fulfillment_status: string;
    customer_name: string | null;
    email: string | null;
    phone: string | null;
    shipping_address: unknown;
    subtotal_satang: number;
    discount_satang: number;
    discount_code: string | null;
    total_satang: number;
    carrier: string | null;
    tracking_number: string | null;
    shop_order_items: { title: string; quantity: number }[];
  };
  const rows = (data ?? []) as unknown as Row[];

  const csv = toCsv([
    [
      "เลขออเดอร์",
      "สั่งเมื่อ",
      "ชำระเมื่อ",
      "สถานะ",
      "ชื่อลูกค้า",
      "อีเมล",
      "โทร",
      "ที่อยู่จัดส่ง",
      "สินค้า",
      "รวมสินค้า (บาท)",
      "ส่วนลด (บาท)",
      "โค้ด",
      "ยอดชำระ (บาท)",
      "ขนส่ง",
      "เลขพัสดุ",
      "รหัสออเดอร์เต็ม",
    ],
    ...rows.map((o) => [
      shortOrderId(o.id),
      stamp(o.created_at),
      stamp(o.paid_at),
      orderBadge(o.status, o.fulfillment_status).label,
      o.customer_name,
      o.email,
      o.phone,
      addressLines(o.shipping_address).join(" "),
      o.shop_order_items.map((item) => `${item.title} x ${item.quantity}`).join("; "),
      baht(o.subtotal_satang),
      baht(o.discount_satang),
      o.discount_code,
      baht(o.total_satang),
      o.carrier,
      o.tracking_number,
      o.id,
    ]),
  ]);

  const day = bangkok.format(new Date()).slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pawsons-orders-${status}-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
