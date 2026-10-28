import Image from "next/image";
import Link from "next/link";
import {
  AdminHeader,
  AdminPager,
  EmptyRows,
  SearchBox,
  StatusBadge,
  adminCard,
  adminTable,
  pageParam,
  textParam,
  MobileRow,
  MobileRows,
  wideOnly,
  NoMatches,
  listHref,
} from "@/components/admin/admin-ui";
import { RoleForm } from "@/components/admin/role-form";
import { cn } from "@/lib/utils";
import { requireAdmin } from "@/lib/admin/auth";
import { formatDateTime } from "@/lib/shop/orders";

export const metadata = { title: "สมาชิก" };

const PER_PAGE = 30;
type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminMembers({ searchParams }: { searchParams: Search }) {
  const { supabase, user } = await requireAdmin();
  const params = await searchParams;
  const q = textParam(params.q).slice(0, 80);
  const page = pageParam(params.page);

  const { data: members, error } = await supabase.rpc("admin_members", {
    p_search: q,
    p_limit: PER_PAGE,
    p_offset: (page - 1) * PER_PAGE,
  });
  if (error) throw new Error("members unavailable");
  const total = members?.[0]?.total_count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  return (
    <>
      <AdminHeader title="สมาชิก" description={`${total} คน`} />
      <SearchBox label="ค้นหาชื่อหรืออีเมล" defaultValue={q} clearHref="/admin/members" />
      {members && members.length > 0 ? (
        <>
          <div className={cn(adminCard, wideOnly)}>
            <table className={adminTable}>
              <thead>
                <tr>
                  <th>สมาชิก</th>
                  <th>สมัครเมื่อ</th>
                  <th>ชำระแล้ว</th>
                  <th className="text-right">บทบาท</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <div className="flex min-w-0 items-center gap-3">
                        {m.avatar_url ? (
                          <Image
                            src={m.avatar_url}
                            alt=""
                            width={36}
                            height={36}
                            unoptimized
                            className="size-9 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <span className="size-9 shrink-0 rounded-full bg-paper-soft" />
                        )}
                        <div className="grid min-w-0">
                          <span className="font-semibold">{m.display_name ?? "ไม่มีชื่อ"}</span>
                          <span className="text-caption break-all text-ink-muted">{m.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>{formatDateTime(m.created_at)}</td>
                    <td>
                      <Link
                        href={listHref("/admin/orders", { status: "all", q: m.email })}
                        className="font-semibold text-ink underline-offset-2 hover:underline"
                      >
                        {m.orders_paid} ออเดอร์
                      </Link>
                    </td>
                    <td className="md:text-right">
                      {m.id === user.id ? (
                        <span data-testid="own-role">
                          <StatusBadge tone="blue">แอดมิน (คุณ)</StatusBadge>
                        </span>
                      ) : (
                        <RoleForm userId={m.id} email={m.email} role={m.role} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <MobileRows>
            {members.map((m) => (
              <MobileRow
                key={m.id}
                media={
                  m.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.avatar_url}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="size-10 shrink-0 rounded-full bg-paper-soft object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="grid size-10 shrink-0 place-items-center rounded-full bg-paper-soft text-body-sm font-bold text-ink-muted"
                    >
                      {(m.display_name ?? m.email).slice(0, 1).toUpperCase()}
                    </span>
                  )
                }
                title={m.display_name ?? "ไม่มีชื่อ"}
                meta={[m.email]}
                below={
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {m.id === user.id ? (
                      <StatusBadge tone="blue">แอดมิน (คุณ)</StatusBadge>
                    ) : (
                      <RoleForm userId={m.id} email={m.email} role={m.role} />
                    )}
                    <Link
                      href={listHref("/admin/orders", { status: "all", q: m.email })}
                      className="inline-flex min-h-11 items-center text-body-sm font-semibold text-ink underline-offset-2 hover:underline"
                    >
                      ดูออเดอร์ ({m.orders_paid})
                    </Link>
                  </div>
                }
              />
            ))}
          </MobileRows>
        </>
      ) : q ? (
        <NoMatches what="สมาชิก" q={q} clearHref="/admin/members" />
      ) : (
        <EmptyRows>ยังไม่มีสมาชิก</EmptyRows>
      )}
      <AdminPager page={page} pages={pages} path="/admin/members" params={{ q }} />
    </>
  );
}
