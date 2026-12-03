import Image from "next/image";
import Link from "next/link";
import { PlusIcon } from "@phosphor-icons/react/ssr";
import {
  AdminHeader,
  AdminPager,
  EmptyRows,
  FilterTabs,
  Notice,
  SearchBox,
  StatusBadge,
  adminButton,
  adminCard,
  adminTable,
  listHref,
  pageParam,
  textParam,
  MobileRow,
  MobileRows,
  Thumb,
  wideOnly,
  NoMatches,
} from "@/components/admin/admin-ui";
import { cn } from "@/lib/utils";
import { requireAdmin } from "@/lib/admin/auth";
import { formatDateTime } from "@/lib/shop/orders";

export const metadata = { title: "โพสต์" };

const PER_PAGE = 30;
type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminContents({ searchParams }: { searchParams: Search }) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const q = textParam(params.q).slice(0, 80);
  const noPicture = textParam(params.picture) === "none";
  const page = pageParam(params.page);
  const from = (page - 1) * PER_PAGE;

  const { data: categories } = await supabase
    .from("content_categories")
    .select("slug,label")
    .order("sort_order");
  const category = (categories ?? []).some((c) => c.slug === textParam(params.category))
    ? textParam(params.category)
    : "all";

  let query = supabase
    .from("contents")
    .select("id,title,category,character_type,language,cover_image_url,created_at", {
      count: "exact",
    });
  if (category !== "all") query = query.eq("category", category);
  if (noPicture) query = query.is("cover_image_url", null);
  if (q) query = query.ilike("title", `%${q.replace(/[%_\\]/g, " ")}%`);
  const {
    data: posts,
    count,
    error,
  } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + PER_PAGE - 1);
  if (error) throw new Error("contents unavailable");

  const pages = Math.max(1, Math.ceil((count ?? 0) / PER_PAGE));
  const picture = noPicture ? "none" : "";
  const tabs = [{ slug: "all", label: "ทั้งหมด" }, ...(categories ?? [])].map((c) => ({
    value: c.slug,
    label: c.label,
    href: listHref("/admin/contents", { category: c.slug, q, picture }),
  }));
  const labelOf = (slug: string) => categories?.find((c) => c.slug === slug)?.label ?? slug;

  return (
    <>
      <AdminHeader
        title="โพสต์"
        description={`${count ?? 0} รายการ${noPicture ? " ที่ยังไม่มีรูป" : ""}`}
        action={
          <Link href="/admin/contents/new" className={adminButton()}>
            <PlusIcon aria-hidden="true" /> เขียนโพสต์
          </Link>
        }
      />
      {textParam(params.deleted) === "1" ? <Notice tone="ok">ลบโพสต์แล้ว</Notice> : null}
      <div className="grid gap-3">
        <FilterTabs label="หมวดโพสต์" items={tabs} current={category} />
        <div className="flex flex-wrap items-center gap-3">
          <SearchBox
            label="ค้นหาหัวเรื่อง"
            defaultValue={q}
            keep={{ category, picture }}
            clearHref={listHref("/admin/contents", { category, picture })}
          />
          <Link
            href={listHref("/admin/contents", { category, q, picture: noPicture ? "" : "none" })}
            className={adminButton("secondary")}
          >
            {noPicture ? "แสดงทุกโพสต์" : "เฉพาะที่ยังไม่มีรูป"}
          </Link>
        </div>
      </div>
      {posts && posts.length > 0 ? (
        <>
          <div className={cn(adminCard, wideOnly)}>
            <table className={adminTable}>
              <thead>
                <tr>
                  <th>โพสต์</th>
                  <th>หมวด</th>
                  <th>ตัวละคร</th>
                  <th>เขียนเมื่อ</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.id}>
                    <td>
                      <Link
                        href={`/admin/contents/${post.id}`}
                        className="flex items-center gap-3 font-semibold text-ink underline-offset-2 hover:underline"
                      >
                        {post.cover_image_url ? (
                          <Image
                            src={post.cover_image_url}
                            alt=""
                            width={40}
                            height={40}
                            className="size-10 shrink-0 rounded-tile object-cover"
                          />
                        ) : (
                          <span className="size-10 shrink-0 rounded-tile bg-paper-soft" />
                        )}
                        <span className="line-clamp-2">{post.title}</span>
                      </Link>
                    </td>
                    <td>
                      {labelOf(post.category)}
                      {post.cover_image_url ? null : (
                        <>
                          {" "}
                          <StatusBadge tone="amber">ไม่มีรูป</StatusBadge>
                        </>
                      )}
                    </td>
                    <td>{post.character_type}</td>
                    <td>{formatDateTime(post.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <MobileRows>
            {posts.map((post) => (
              <MobileRow
                key={post.id}
                href={`/admin/contents/${post.id}`}
                media={<Thumb src={post.cover_image_url} />}
                title={post.title}
                meta={[
                  labelOf(post.category),
                  post.character_type,
                  formatDateTime(post.created_at),
                ]}
                aside={
                  post.cover_image_url ? null : <StatusBadge tone="amber">ไม่มีรูป</StatusBadge>
                }
              />
            ))}
          </MobileRows>
        </>
      ) : q ? (
        <NoMatches
          what="โพสต์"
          q={q}
          clearHref={listHref("/admin/contents", { category, picture })}
        />
      ) : (
        <EmptyRows>ไม่มีโพสต์ในหมวดนี้</EmptyRows>
      )}
      <AdminPager
        page={page}
        pages={pages}
        path="/admin/contents"
        params={{ category, q, picture }}
      />
    </>
  );
}
