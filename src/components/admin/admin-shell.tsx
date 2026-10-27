"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowSquareOutIcon,
  ChartBarIcon,
  DotsThreeOutlineIcon,
  NewspaperIcon,
  PackageIcon,
  ReceiptIcon,
  TicketIcon,
  UsersIcon,
  type Icon,
} from "@phosphor-icons/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: Icon };

const MAIN: NavItem[] = [
  { href: "/admin", label: "ภาพรวม", icon: ChartBarIcon },
  { href: "/admin/orders", label: "ออเดอร์", icon: ReceiptIcon },
  { href: "/admin/products", label: "สินค้า", icon: PackageIcon },
  { href: "/admin/contents", label: "โพสต์", icon: NewspaperIcon },
];
const MORE: NavItem[] = [
  { href: "/admin/members", label: "สมาชิก", icon: UsersIcon },
  { href: "/admin/discounts", label: "โค้ดส่วนลด", icon: TicketIcon },
];
const ALL = [...MAIN, ...MORE];

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === href : pathname.startsWith(href);
}

/**
 * Admin frame. Wide screens: a menu on the left. Phones: a slim top bar and a bottom tab bar
 * (four tabs and "เพิ่มเติม"), like the site's own bottom nav, so every screen is one thumb away.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const current = ALL.find((item) => isActive(pathname, item.href));

  return (
    <div
      data-admin
      className="min-h-dvh font-line md:mx-auto md:grid md:max-w-[1320px] md:grid-cols-[224px_minmax(0,1fr)] md:gap-8 md:p-6"
    >
      {/* Phones: the logo and where you are. */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-line bg-paper/95 px-4 md:hidden">
        <Link href="/admin" className={cn("flex min-h-11 items-center gap-2 rounded-tile", focus)}>
          <Image
            src="/logos/Logo_main.svg"
            width={84}
            height={20}
            alt="pawsons"
            preload
            className="h-5 w-[84px] object-contain"
          />
          <span className="text-caption font-semibold text-ink-muted">Admin</span>
        </Link>
        {current ? (
          <span className="text-body-sm font-semibold text-ink-soft">{current.label}</span>
        ) : null}
      </header>

      {/* Wide screens: the menu on the left. */}
      <aside className="max-md:hidden md:sticky md:top-6 md:h-fit md:rounded-card-sm md:border md:border-line md:bg-cream md:p-3">
        <Link
          href="/admin"
          className={cn("flex min-h-11 items-center gap-2 rounded-tile px-2 pb-3", focus)}
        >
          <Image
            src="/logos/Logo_main.svg"
            width={96}
            height={22}
            alt="pawsons"
            preload
            className="h-[22px] w-24 object-contain"
          />
          <span className="text-caption font-semibold text-ink-muted">Admin</span>
        </Link>
        <nav aria-label="เมนูแอดมิน">
          <ul className="grid gap-0.5">
            {ALL.map((item) => (
              <li key={item.href}>
                <SideLink item={item} active={isActive(pathname, item.href)} />
              </li>
            ))}
          </ul>
        </nav>
        <Link
          href="/"
          className={cn(
            "mt-3 flex min-h-11 items-center gap-2 rounded-tile border-t border-line px-3 pt-3 text-body-sm text-ink-muted hover:text-ink",
            focus,
          )}
        >
          <ArrowSquareOutIcon aria-hidden="true" className="size-5" /> กลับไปหน้าเว็บ
        </Link>
      </aside>

      {/* The root layout already renders <main>; this is the admin column inside it. */}
      <div className="grid w-full max-w-[1040px] min-w-0 content-start gap-6 px-4 pt-5 pb-[calc(88px+env(safe-area-inset-bottom))] md:px-0 md:py-2">
        {children}
      </div>

      <BottomTabs pathname={pathname} />
    </div>
  );
}

function SideLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center gap-2.5 rounded-tile px-3 text-body-sm font-semibold",
        active ? "bg-ink text-cream" : "text-ink-soft hover:bg-paper-soft",
        focus,
      )}
    >
      <Icon aria-hidden="true" weight={active ? "fill" : "regular"} className="size-5" />
      {item.label}
    </Link>
  );
}

const tab =
  "flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-tile text-caption font-semibold";

function BottomTabs({ pathname }: { pathname: string }) {
  const moreActive = MORE.some((item) => isActive(pathname, item.href));
  return (
    <nav
      aria-label="เมนูแอดมิน"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-cream px-2 pt-1 pb-[max(4px,env(safe-area-inset-bottom))] md:hidden"
    >
      <ul className="grid grid-cols-5 gap-1">
        {MAIN.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(tab, active ? "text-ink" : "text-ink-muted", focus)}
              >
                <span
                  className={cn(
                    "grid h-7 w-12 place-items-center rounded-full",
                    active && "bg-sun text-sun-ink",
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    weight={active ? "fill" : "regular"}
                    className="size-5"
                  />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
        <li>
          <DropdownMenu>
            <DropdownMenuTrigger
              className={cn(tab, "w-full", moreActive ? "text-ink" : "text-ink-muted", focus)}
            >
              <span
                className={cn(
                  "grid h-7 w-12 place-items-center rounded-full",
                  moreActive && "bg-sun text-sun-ink",
                )}
              >
                <DotsThreeOutlineIcon
                  aria-hidden="true"
                  weight={moreActive ? "fill" : "regular"}
                  className="size-5"
                />
              </span>
              เพิ่มเติม
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side="top"
              align="end"
              sideOffset={10}
              className="w-56 rounded-card-sm bg-cream p-2 font-line text-ink shadow-card ring-1 ring-ink/5"
            >
              {MORE.map((item) => {
                const Icon = item.icon;
                return (
                  <DropdownMenuItem
                    key={item.href}
                    render={<Link href={item.href} />}
                    className="min-h-11 gap-2.5 rounded-tile px-3 text-body-sm font-semibold text-ink focus:bg-paper-soft focus:text-ink"
                  >
                    <Icon aria-hidden="true" className="size-5" />
                    {item.label}
                  </DropdownMenuItem>
                );
              })}
              <DropdownMenuSeparator className="mx-1 my-1 h-px bg-line" />
              <DropdownMenuItem
                render={<Link href="/" />}
                className="min-h-11 gap-2.5 rounded-tile px-3 text-body-sm text-ink-muted focus:bg-paper-soft focus:text-ink"
              >
                <ArrowSquareOutIcon aria-hidden="true" className="size-5" />
                กลับไปหน้าเว็บ
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </li>
      </ul>
    </nav>
  );
}
