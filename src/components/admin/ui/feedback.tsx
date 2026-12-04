import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { adminButton, adminCard } from "./base";

const badgeTones = {
  neutral: "bg-muted text-foreground",
  green: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  blue: "bg-sky-50 text-sky-700",
  danger: "bg-destructive/10 text-destructive",
};
export type BadgeTone = keyof typeof badgeTones;

export function StatusBadge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-full px-2 text-xs font-medium whitespace-nowrap",
        badgeTones[tone],
      )}
    >
      {children}
    </span>
  );
}

/** A one-line result under a form or at the top of a page. */
export function Notice({ tone, children }: { tone: "ok" | "error"; children: ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg px-3 py-2 text-sm",
        tone === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-destructive/10 text-destructive",
      )}
    >
      {children}
    </p>
  );
}

/** The result of the last save: an error, or a short "saved" line. */
export function FormNotice({
  state,
}: {
  state: { ok?: boolean; error?: string; message?: string };
}) {
  if (state.error) return <Notice tone="error">{state.error}</Notice>;
  if (state.ok && state.message) return <Notice tone="ok">{state.message}</Notice>;
  return null;
}

export function EmptyRows({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className={cn(adminCard, "grid justify-items-center gap-2 py-8 text-center")}>
      <p className="text-sm text-muted-foreground">{children}</p>
      {action}
    </div>
  );
}

/** "Nothing matches "…"", with a link back to the whole list. */
export function NoMatches({ what, q, clearHref }: { what: string; q: string; clearHref: string }) {
  return (
    <EmptyRows
      action={
        <Link href={clearHref} className={adminButton("secondary")}>
          ล้างการค้นหา
        </Link>
      }
    >
      ไม่พบ{what}ที่ตรงกับ “{q}”
    </EmptyRows>
  );
}
