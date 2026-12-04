import type { ReactNode } from "react";
import Link from "next/link";
import { CaretLeftIcon } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";
import { adminButton, adminCard, focus } from "./base";
import { EmptyRows } from "./feedback";

export function AdminHeader({
  title,
  description,
  action,
  back,
  badge,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  /** Where the page sits (a detail page): a small link above the title. */
  back?: { href: string; label: string };
  /** A state that belongs with the title (an order's status). */
  badge?: ReactNode;
}) {
  return (
    <header className="grid gap-2">
      {back ? (
        <Link
          href={back.href}
          className={cn(
            "-ml-1 flex min-h-9 w-fit items-center gap-1 rounded-lg px-1 text-sm text-muted-foreground hover:text-foreground",
            focus,
          )}
        >
          <CaretLeftIcon aria-hidden="true" /> {back.label}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="grid min-w-0 gap-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
            {badge}
          </div>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {action ? <div className="ml-auto">{action}</div> : null}
      </div>
    </header>
  );
}

/** The page for a product, post or order that is not there (deleted, or a wrong link). */
export function NotFoundPanel({
  title,
  back,
}: {
  title: string;
  back: { href: string; label: string };
}) {
  return (
    <>
      <AdminHeader title={title} back={back} />
      <EmptyRows
        action={
          <Link href={back.href} className={adminButton("secondary")}>
            ไปที่{back.label}
          </Link>
        }
      >
        อาจถูกลบไปแล้ว หรือลิงก์ไม่ถูกต้อง
      </EmptyRows>
    </>
  );
}

/** A long form on wide screens: the content on the left, a panel of settings and Save on the right. */
export const editorGrid = "grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start";
export const editorSide = "grid gap-4 lg:sticky lg:top-18";
export const editorSection = cn(adminCard, "grid gap-4");
export const sectionTitle = "text-base font-semibold text-foreground";

/**
 * Save on phones: a bar that stays at the bottom while the long form scrolls under it.
 * Wide screens save from the side panel instead.
 */
export function SaveBar({ children, notice }: { children: ReactNode; notice?: ReactNode }) {
  return (
    <div className="sticky bottom-[calc(12px+env(safe-area-inset-bottom))] z-30 grid gap-2 rounded-xl border border-border bg-card p-3 shadow-lg lg:hidden">
      <div className="flex flex-wrap items-center gap-3">{children}</div>
      {notice}
    </div>
  );
}

/** Save on wide screens, at the top of the side panel. */
export function SavePanel({ children, notice }: { children: ReactNode; notice?: ReactNode }) {
  return (
    <div className={cn(adminCard, "grid gap-3 max-lg:hidden")}>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
      {notice}
    </div>
  );
}
