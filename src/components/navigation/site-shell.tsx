"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { FinchNav, type FinchAccount } from "@/components/finch/finch-nav";
import type { MenuItem } from "@/components/finch/finch-menu";
import { resolveFinchTheme } from "@/components/finch/finch-theme";
import { avatarUrl, displayName } from "@/lib/auth/display";
import { useAuth } from "@/lib/auth/use-auth";
import { usePagePath, useT } from "@/lib/i18n/client";
import type { Translate } from "@/lib/i18n/lang";
import { readQuizResult } from "@/lib/quiz-result";
import { isAdminPath } from "./hide-on-admin";
import { FEATURES } from "@/lib/features";

/**
 * The profile menu's tiles: the shop first (it is not a tab, so this is its main door), then the
 * member's own places. The quiz has its own banner in the menu.
 */
const tiles = (tr: Translate): MenuItem[] => [
  ...memberTiles(tr),
  ...(FEATURES.collectibles ? [collectionTile(tr)] : []),
  ...(FEATURES.coins ? [decorTile(tr)] : []),
];

const collectionTile = (tr: Translate): MenuItem => ({
  label: tr("สมุดสะสม", "Collection book"),
  hint: tr("ของจากเพื่อนทุกตัว", "Gifts from every friend"),
  href: "/collectibles",
  emoji: "books",
});

const memberTiles = (tr: Translate): MenuItem[] => [
  {
    label: tr("ร้านค้า", "Shop"),
    hint: tr("ของจากเพื่อน ๆ", "Things from the friends"),
    href: "/shop",
    emoji: "wrapped_gift",
  },
  {
    label: tr("ตะกร้า", "Cart"),
    hint: tr("ของที่รอจ่าย", "Waiting to be paid"),
    href: "/shop/cart",
    emoji: "shopping_cart",
  },
  {
    label: tr("ออเดอร์ของฉัน", "My orders"),
    hint: tr("ของที่สั่งไว้", "What you ordered"),
    href: "/shop/orders",
    emoji: "package",
  },
  {
    label: tr("บุ๊กมาร์ก", "Bookmarks"),
    hint: tr("เรื่องที่บันทึกไว้", "Stories you saved"),
    href: "/bookmarks",
    emoji: "bookmark",
  },
];

const decorTile = (tr: Translate): MenuItem => ({
  label: tr("ของแต่งห้อง", "Room decor"),
  hint: tr("แลกด้วยเหรียญ", "Trade for coins"),
  href: "/shop/coins",
  emoji: "sparkles",
});

/** The share card once the visitor has a quiz result. Admin stays on the account page. */
const more = (tr: Translate, resultType: string | null): MenuItem[] => [
  ...(resultType
    ? [
        {
          label: tr("แชร์เพื่อนของคุณ", "Share your friend"),
          hint: tr("การ์ดไว้แชร์ให้เพื่อนดู", "A card to show your friends"),
          href: `/share/${resultType.toLowerCase()}`,
          emoji: "megaphone" as const,
        },
      ]
    : []),
];

/**
 * The frame of every public page: the Finch-style navigation and a page colour that follows the
 * section (or the house, on a house page). It also hands those colours down as tokens, so the
 * buttons, chips and cards written before the redesign take them without changing: the "sun"
 * accent becomes the house or section colour, and the page and card surfaces warm up.
 * /admin keeps its own frame.
 */
export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePagePath();
  const auth = useAuth();
  const { lang, tr } = useT();
  // The quiz result lives in this browser: read after the first paint (the server has none),
  // and again on each page, so finishing the quiz shows the share card in the menu.
  const [resultType, setResultType] = useState<string | null>(null);
  useEffect(() => {
    setResultType(readQuizResult()?.type ?? null);
  }, [pathname]);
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
      ? { state: "in", name: displayName(auth.user, lang), picture: avatarUrl(auth.user) }
      : { state: "out" };

  return (
    <div
      style={vars}
      className="group/site finch-site min-h-dvh bg-(--finch-page) pt-16 transition-colors duration-300 motion-reduce:transition-none md:pt-24"
    >
      {children}
      <FinchNav
        active={t.tab}
        account={account}
        theme={{ bar: t.bar, page: t.page }}
        menu={{ tiles: tiles(tr), more: more(tr, resultType) }}
      />
    </div>
  );
}
