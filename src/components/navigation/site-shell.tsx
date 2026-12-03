"use client";

import type { CSSProperties, ReactNode } from "react";
import { usePathname } from "next/navigation";
import { FinchNav, type FinchAccount, type FinchTabId } from "@/components/finch/finch-nav";
import type { MenuItem } from "@/components/finch/finch-menu";
import { resolveFinchTheme } from "@/components/finch/finch-theme";
import { avatarUrl, displayName } from "@/lib/auth/display";
import { useAuth } from "@/lib/auth/use-auth";
import { isAdminPath } from "./hide-on-admin";

const HREFS: Record<FinchTabId, string> = {
  home: "/",
  characters: "/characters",
  houses: "/houses",
  contents: "/contents",
  shop: "/shop",
  account: "/account",
};

/** The member's own places, as an even 2 x 2 (the quiz has its own banner in the menu). */
const TILES: MenuItem[] = [
  { label: "สมุดสะสม", hint: "ของจากเพื่อนทุกตัว", href: "/collectibles", emoji: "books" },
  { label: "ออเดอร์ของฉัน", hint: "ของที่สั่งไว้", href: "/shop/orders", emoji: "package" },
  { label: "ตะกร้า", hint: "ของที่รอจ่าย", href: "/shop/cart", emoji: "shopping_cart" },
  { label: "ของแต่งห้อง", hint: "แลกด้วยเหรียญ", href: "/shop/coins", emoji: "sparkles" },
];

const MORE: MenuItem[] = [{ label: "ดูผลตัวอย่าง", href: "/results/infp", emoji: "envelope" }];

/**
 * The frame of every public page: the Finch-style navigation and a page colour that follows the
 * section (or the house, on a house page). It also hands those colours down as tokens, so the
 * buttons, chips and cards written before the redesign take them without changing: the "sun"
 * accent becomes the house or section colour, and the page and card surfaces warm up.
 * /admin keeps its own frame.
 */
export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const auth = useAuth();
  if (isAdminPath(pathname)) return <>{children}</>;

  const t = resolveFinchTheme(pathname);
  const vars = {
    "--finch-page": t.page,
    "--finch-bar": t.bar,
    "--finch-soft": t.soft,
    "--color-sun": t.bar,
    "--color-sun-ink": "#ffffff",
    "--color-ledge-warm": "rgb(0 0 0 / 0.25)",
    "--color-cream": "#fffefb",
    "--color-paper": t.page,
  } as CSSProperties;

  const account: FinchAccount = auth.loading
    ? { state: "loading" }
    : auth.user
      ? { state: "in", name: displayName(auth.user), picture: avatarUrl(auth.user) }
      : { state: "out" };

  return (
    <div
      style={vars}
      className="finch-site min-h-dvh bg-(--finch-page) pt-16 transition-colors duration-300 motion-reduce:transition-none md:pt-24"
    >
      {children}
      <FinchNav
        active={t.tab}
        account={account}
        theme={{ bar: t.bar, page: t.page }}
        hrefs={HREFS}
        menu={{
          tiles: TILES,
          more: auth.isAdmin
            ? [...MORE, { label: "จัดการเว็บ", href: "/admin", emoji: "gear" }]
            : MORE,
        }}
      />
    </div>
  );
}
