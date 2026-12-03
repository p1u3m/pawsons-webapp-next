import Image from "next/image";
import Link from "next/link";
import { PlusIcon } from "@phosphor-icons/react/ssr";
import {
  AdminHeader,
  AdminPager,
  EmptyRows,
  FilterTabs,
  SearchBox,
  StatusBadge,
  adminButton,
  adminCard,
  adminTable,
  listHref,
  pageParam,
  textParam,
  MobileRow,
  Notice,
  MobileRows,
  Thumb,
  wideOnly,
  NoMatches,
} from "@/components/admin/admin-ui";
import { cn } from "@/lib/utils";
import { StockForm } from "@/components/admin/stock-form";
import { requireAdmin } from "@/lib/admin/auth";
import { productImageUrl } from "@/lib/shop/images";
import { kindLabel } from "@/lib/shop/kinds";
import { formatBaht } from "@/lib/shop/money";

export const metadata = { title: "สินค้า" };

const PER_PAGE = 30;
const LOW_STOCK = 3;
const FILTERS = [
  { value: "all", label: "ทั้งหมด" },
  { value: "active", label: "เปิดขาย" },
  { value: "hidden", label: "ปิดการขาย" },
  { value: "low", label: "ใกล้หมด" },
] as const;

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminProducts({ searchParams }: { searchParams: Search }) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const raw = textParam(params.stock) === "low" ? "low" : textParam(params.show);
  const show = FILTERS.find((f) => f.value === raw)?.value ?? "all";
  const q = textParam(params.q).slice(0, 80);
  const page = pageParam(params.page);
  const from = (page - 1) * PER_PAGE;

  let query = supabase
    .from("shop_products")
    .select("slug,title,kind,price_satang,stock_qty,active,image_path", { count: "exact" });
  if (show === "active") query = query.eq("active", true);
  if (show === "hidden") query = query.eq("active", false);
  if (show === "low") query = query.eq("active", true).lte("stock_qty", LOW_STOCK);
  if (q) {
    const like = `%${q.replace(/[%_,()\\]/g, " ")}%`;
    query = query.or(`title.ilike.${like},slug.ilike.${like}`);
  }
  const {
    data: products,
    count,
    error,
  } = await query
    .order("sort_order")
    .order("title")
    .range(from, from + PER_PAGE - 1);
  if (error) throw new Error("products unavailable");
  const pages = Math.max(1, Math.ceil((count ?? 0) / PER_PAGE));
  const tabs = FILTERS.map((f) => ({
    ...f,
    href: listHref("/admin/products", { show: f.value, q }),
  }));

  return (
    <>
      <AdminHeader
        title="สินค้า"
        description={`${count ?? 0} รายการ`}
        action={
          <Link href="/admin/products/new" className={adminButton()}>
            <PlusIcon aria-hidden="true" /> เพิ่มสินค้า
          </Link>
        }
      />
      {textParam(params.deleted) === "1" ? <Notice tone="ok">ลบสินค้าแล้ว</Notice> : null}
      <div className="grid gap-3">
        <FilterTabs label="กรองสินค้า" items={tabs} current={show} />
        <SearchBox
          label="ค้นหาชื่อสินค้า"
          defaultValue={q}
          keep={{ show }}
          clearHref={listHref("/admin/products", { show })}
        />
      </div>
      {products && products.length > 0 ? (
        <>
          <div className={cn(adminCard, wideOnly)}>
            <table className={adminTable}>
              <thead>
                <tr>
                  <th>สินค้า</th>
                  <th>หมวด</th>
                  <th>ราคา</th>
                  <th>สต็อก</th>
                  <th>สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const src = productImageUrl(p.image_path);
                  return (
                    <tr key={p.slug}>
                      <td>
                        <Link
                          href={`/admin/products/${p.slug}`}
                          className="flex items-center gap-3 font-semibold text-ink underline-offset-2 hover:underline"
                        >
                          {src ? (
                            <Image
                              src={src}
                              alt=""
                              width={40}
                              height={40}
                              className="size-10 shrink-0 rounded-tile object-cover"
                            />
                          ) : (
                            <span className="size-10 shrink-0 rounded-tile bg-paper-soft" />
                          )}
                          {p.title}
                        </Link>
                      </td>
                      <td>{kindLabel(p.kind)}</td>
                      <td>{formatBaht(p.price_satang)}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <StockForm slug={p.slug} title={p.title} stock={p.stock_qty} />
                          {p.stock_qty === 0 ? (
                            <StatusBadge tone="danger">หมด</StatusBadge>
                          ) : p.stock_qty <= LOW_STOCK ? (
                            <StatusBadge tone="amber">ใกล้หมด</StatusBadge>
                          ) : null}
                        </div>
                      </td>
                      <td>
                        {p.active ? (
                          <StatusBadge tone="green">เปิดขาย</StatusBadge>
                        ) : (
                          <StatusBadge tone="neutral">ปิดการขาย</StatusBadge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <MobileRows>
            {products.map((p) => (
              <MobileRow
                key={p.slug}
                href={`/admin/products/${p.slug}`}
                media={<Thumb src={productImageUrl(p.image_path)} />}
                title={p.title}
                meta={[kindLabel(p.kind), p.active ? null : "ปิดการขาย"]}
                aside={
                  <>
                    <span>{formatBaht(p.price_satang)}</span>
                    {p.stock_qty === 0 ? (
                      <StatusBadge tone="danger">หมด</StatusBadge>
                    ) : p.stock_qty <= LOW_STOCK ? (
                      <StatusBadge tone="amber">ใกล้หมด</StatusBadge>
                    ) : null}
                  </>
                }
                below={<StockForm slug={p.slug} title={p.title} stock={p.stock_qty} />}
              />
            ))}
          </MobileRows>
        </>
      ) : q ? (
        <NoMatches what="สินค้า" q={q} clearHref={listHref("/admin/products", { show })} />
      ) : (
        <EmptyRows>ไม่มีสินค้าในหมวดนี้</EmptyRows>
      )}
      <AdminPager page={page} pages={pages} path="/admin/products" params={{ show, q }} />
    </>
  );
}
