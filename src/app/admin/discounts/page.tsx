import {
  AdminHeader,
  EmptyRows,
  StatusBadge,
  adminCard,
  adminTable,
  type BadgeTone,
  MobileRow,
  MobileRows,
  wideOnly,
} from "@/components/admin/admin-ui";
import {
  DiscountLimitsForm,
  DiscountRowActions,
  NewDiscountForm,
} from "@/components/admin/discount-controls";
import { cn } from "@/lib/utils";
import { requireAdmin } from "@/lib/admin/auth";
import { formatBaht } from "@/lib/shop/money";

export const metadata = { title: "โค้ดส่วนลด" };

const thaiDay = new Intl.DateTimeFormat("th-TH", { dateStyle: "medium", timeZone: "Asia/Bangkok" });
// en-CA formats as YYYY-MM-DD, the value a date input takes.
const isoDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" });

type Code = {
  active: boolean;
  expires_at: string | null;
  max_uses: number | null;
  used_count: number;
};

function codeState(code: Code, now: number): { tone: BadgeTone; label: string } {
  if (!code.active) return { tone: "neutral", label: "ปิดอยู่" };
  if (code.expires_at && new Date(code.expires_at).getTime() <= now) {
    return { tone: "danger", label: "หมดอายุ" };
  }
  if (code.max_uses !== null && code.used_count >= code.max_uses) {
    return { tone: "amber", label: "ใช้ครบแล้ว" };
  }
  return { tone: "green", label: "เปิดใช้" };
}

export default async function AdminDiscounts() {
  const { supabase } = await requireAdmin();
  const { data: codes, error } = await supabase
    .from("discount_codes")
    .select("id,code,kind,value,max_uses,used_count,expires_at,active,created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error("discount codes unavailable");
  const now = Date.now();

  return (
    <>
      <AdminHeader title="โค้ดส่วนลด" description={`${codes?.length ?? 0} โค้ด`} />
      <NewDiscountForm />
      {codes && codes.length > 0 ? (
        <>
          <div className={cn(adminCard, wideOnly)}>
            <table className={adminTable}>
              <thead>
                <tr>
                  <th>โค้ด</th>
                  <th>ส่วนลด</th>
                  <th>การใช้</th>
                  <th>หมดอายุ</th>
                  <th>สถานะ</th>
                  <th className="text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {codes.map((code) => {
                  const state = codeState(code, now);
                  return (
                    <tr key={code.id}>
                      <td className="font-semibold">
                        <span className="font-bold tracking-wide">{code.code}</span>
                        <DiscountLimitsForm
                          id={code.id}
                          maxUses={code.max_uses}
                          expires={code.expires_at ? isoDay.format(new Date(code.expires_at)) : ""}
                        />
                      </td>
                      <td>
                        {code.kind === "percent"
                          ? `ลด ${code.value}%`
                          : `ลด ${formatBaht(code.value)}`}
                      </td>
                      <td>
                        ใช้แล้ว {code.used_count}
                        {code.max_uses !== null ? ` / ${code.max_uses}` : ""}
                      </td>
                      <td>
                        {code.expires_at ? thaiDay.format(new Date(code.expires_at)) : "ไม่มี"}
                      </td>
                      <td>
                        <StatusBadge tone={state.tone}>{state.label}</StatusBadge>
                      </td>
                      <td className="md:text-right">
                        <DiscountRowActions
                          id={code.id}
                          active={code.active}
                          canDelete={code.used_count === 0}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <MobileRows>
            {codes.map((code) => {
              const state = codeState(code, now);
              return (
                <MobileRow
                  key={code.id}
                  title={<span className="font-bold tracking-wide">{code.code}</span>}
                  meta={[
                    code.kind === "percent" ? `ลด ${code.value}%` : `ลด ${formatBaht(code.value)}`,
                    `ใช้แล้ว ${code.used_count}${code.max_uses !== null ? `/${code.max_uses}` : ""}`,
                    code.expires_at ? `ถึง ${thaiDay.format(new Date(code.expires_at))}` : null,
                  ]}
                  aside={<StatusBadge tone={state.tone}>{state.label}</StatusBadge>}
                  below={
                    <div className="grid gap-1">
                      <DiscountRowActions
                        id={code.id}
                        active={code.active}
                        canDelete={code.used_count === 0}
                      />
                      <DiscountLimitsForm
                        id={code.id}
                        maxUses={code.max_uses}
                        expires={code.expires_at ? isoDay.format(new Date(code.expires_at)) : ""}
                      />
                    </div>
                  }
                />
              );
            })}
          </MobileRows>
        </>
      ) : (
        <EmptyRows>ยังไม่มีโค้ดส่วนลด</EmptyRows>
      )}
    </>
  );
}
