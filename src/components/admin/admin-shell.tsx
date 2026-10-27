"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowSquareOutIcon,
  ChartBarIcon,
  NewspaperIcon,
  PackageIcon,
  ReceiptIcon,
  TicketIcon,
  UsersIcon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "ภาพรวม", icon: ChartBarIcon },
  { href: "/admin/orders", label: "ออเดอร์", icon: ReceiptIcon },
  { href: "/admin/products", label: "สินค้า", icon: PackageIcon },
  { href: "/admin/contents", label: "โพสต์", icon: NewspaperIcon },
  { href: "/admin/members", label: "สมาชิก", icon: UsersIcon },
  { href: "/admin/discounts", label: "โค้ดส่วนลด", icon: TicketIcon },
];

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === href : pathname.startsWith(href);
}

/** Admin frame: a menu on the left on wide screens, a sliding row of tabs on phones. */
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div
      data-admin
      className="min-h-dvh font-line md:grid md:grid-cols-[220px_minmax(0,1fr)] md:gap-6 md:p-6"
    >
      <aside className="border-b border-line bg-cream md:sticky md:top-6 md:h-fit md:rounded-card-sm md:border md:p-3">
        <div className="flex items-center justify-between gap-3 px-4 pt-3 md:px-2 md:pt-1 md:pb-3">
          <Link
            href="/admin"
            className={cn("flex min-h-11 items-center gap-2 rounded-tile", focus)}
          >
            <Image src="/logos/Logo_main.svg" width={96} height={22} alt="pawsons" />
            <span className="text-caption font-semibold text-ink-muted">Admin</span>
          </Link>
          <Link
            href="/"
            className={cn(
              "flex min-h-11 items-center gap-1 rounded-tile text-caption text-ink-muted hover:text-ink md:hidden",
              focus,
            )}
          >
            หน้าเว็บ <ArrowSquareOutIcon aria-hidden="true" />
          </Link>
        </div>
        <nav aria-label="เมนูแอดมิน">
          <ul className="flex gap-1 overflow-x-auto px-3 pb-2 md:grid md:overflow-visible md:p-0">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href);
              return (
                <li key={href} className="shrink-0">
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-2 rounded-tile px-3 text-body-sm font-semibold whitespace-nowrap",
                      active ? "bg-ink text-cream" : "text-ink-soft hover:bg-paper-soft",
                      focus,
                    )}
                  >
                    <Icon
                      aria-hidden="true"
                      weight={active ? "fill" : "regular"}
                      className="size-5"
                    />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <Link
          href="/"
          className={cn(
            "mt-3 flex min-h-11 items-center gap-2 rounded-tile border-t border-line px-3 pt-3 text-body-sm text-ink-muted hover:text-ink max-md:hidden",
            focus,
          )}
        >
          <ArrowSquareOutIcon aria-hidden="true" className="size-5" /> กลับไปหน้าเว็บ
        </Link>
      </aside>
      <div className="grid min-w-0 content-start gap-6 px-4 py-6 md:px-0 md:py-2">{children}</div>
    </div>
  );
}
