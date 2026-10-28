import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { adminButton, adminCard } from "./base";

const badgeTones = {
  neutral: "bg-paper-soft text-ink-soft",
  green: "bg-clover text-green-ink",
  amber: "bg-dandelion text-amber-ink",
  blue: "bg-forget text-blue-ink",
  danger: "bg-danger-tint text-danger-ink",
};
export type BadgeTone = keyof typeof badgeTones;

export function StatusBadge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-caption font-semibold whitespace-nowrap",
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
        "rounded-tile px-3 py-2 text-body-sm",
        tone === "ok" ? "bg-clover text-green-ink" : "bg-danger-tint text-danger-ink",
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
      <p className="text-body-sm text-ink-muted">{children}</p>
      {action}
    </div>
  );
}

/** "Nothing matches "…"", with a link back to the whole list. */
export function NoMatches({ what, q, clearHref }: { what: string; q: string; clearHref: string }) {
  return (
    <EmptyRows
      action={
        <Link href={clearHref} className={cn(adminButton("secondary"), "min-h-10")}>
          ล้างการค้นหา
        </Link>
      }
    >
      ไม่พบ{what}ที่ตรงกับ “{q}”
    </EmptyRows>
  );
}
