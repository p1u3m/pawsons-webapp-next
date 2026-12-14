"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import { FinchStrokeDefs, FluentEmoji, type FluentEmojiName } from "./fluent-emoji";
import { FinchMenu, FinchMenuButton, type MenuItem } from "./finch-menu";
import { FINCH_THEMES, FinchFab, floatingSpot, type FinchTabId } from "./finch-shared";

export { FINCH_THEMES, FinchFab, type FinchTabId };

/** A tab on the bar. Only these four; the shop and the account live in the profile menu. */
export type FinchBarTabId = Extract<FinchTabId, "home" | "together" | "map" | "contents">;

export interface FinchTab {
  id: FinchBarTabId;
  href: string;
  label: string;
  /** The label in English. */
  en: string;
  emoji: FluentEmojiName;
}

/**
 * Each tab answers one question a visitor has: who am I, how do I get along with someone, how
 * does everything fit together, and what is there to read.
 */
export const FINCH_TABS: FinchTab[] = [
  { id: "home", href: "/", label: "ฉัน", en: "Me", emoji: "house" },
  { id: "together", href: "/together", label: "กับคนอื่น", en: "Together", emoji: "two_hearts" },
  { id: "map", href: "/map", label: "แผนที่", en: "Map", emoji: "world_map" },
  { id: "contents", href: "/contents", label: "เรื่องเล่า", en: "Stories", emoji: "open_book" },
];

export type FinchAccount =
  { state: "loading" } | { state: "out" } | { state: "in"; name: string; picture?: string | null };

interface FinchNavProps {
  active: FinchTabId;
  account: FinchAccount;
  /** Lab only: select a tab without leaving the page. Without it the tabs are real links. */
  onSelect?: (id: FinchTabId) => void;
  /** Colours of the bar; defaults to the section's own. A house page passes its house here. */
  theme?: { bar: string; page: string };
  /** Menu contents; without them the menu shows the lab's sample ones. */
  menu?: { tiles?: MenuItem[]; more?: MenuItem[] };
}

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/** The member's picture, their first letter, or a plain figure when signed out. */
export function AccountPicture({ account, size }: { account: FinchAccount; size: number }) {
  if (account.state !== "in") return <FluentEmoji name="bust_in_silhouette" size={size} />;
  const style = { width: size, height: size } satisfies CSSProperties;
  return (
    <span
      style={style}
      className="grid shrink-0 place-items-center overflow-hidden rounded-full bg-paper-soft text-body-sm font-bold text-ink"
    >
      {account.picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={account.picture}
          alt=""
          referrerPolicy="no-referrer"
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{account.name.slice(0, 1).toUpperCase()}</span>
      )}
    </span>
  );
}

function TabItem({
  tab,
  active,
  layout,
  onSelect,
}: {
  tab: FinchTab;
  active: boolean;
  layout: "stack" | "row";
  onSelect?: (id: FinchTabId) => void;
}) {
  const { tr } = useT();
  const className = cn(
    "finch-tab group flex items-center justify-center rounded-(--finch-r-tile) font-semibold",
    layout === "stack"
      ? "min-h-16 w-full flex-col gap-0.5 px-0 pt-1.5 pb-1 text-caption whitespace-nowrap"
      : "min-h-12 flex-row gap-2 px-4 text-body-sm",
    active ? "bg-white/18 text-white" : "text-white hover:bg-white/10",
    focus,
  );
  const inner = (
    <>
      <span className="finch-emoji grid place-items-center" data-active={active}>
        <FluentEmoji name={tab.emoji} size={layout === "stack" ? 32 : 26} />
      </span>
      <span className="leading-[1.2]">{tr(tab.label, tab.en)}</span>
    </>
  );

  if (onSelect) {
    return (
      <button
        type="button"
        onClick={() => onSelect(tab.id)}
        aria-current={active ? "page" : undefined}
        className={className}
      >
        {inner}
      </button>
    );
  }
  return (
    <Link href={tab.href} aria-current={active ? "page" : undefined} className={className}>
      {inner}
    </Link>
  );
}

/**
 * Finch-style navigation. Phones: a floating bar at the bottom with four tabs, big colour emoji
 * over a label, the active tab on a soft pill. md and up: the same tabs as a pill at the top.
 * The profile button in the top right corner opens the menu: account, shop, cart, orders,
 * bookmarks and language. The bar takes its colour from the section (`--finch-bar`).
 */
export function FinchNav({ active, account, onSelect, theme: themeProp, menu }: FinchNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const theme = themeProp ?? FINCH_THEMES[active];
  const style = { "--finch-bar": theme.bar } as CSSProperties;
  const tabs = (layout: "stack" | "row") =>
    FINCH_TABS.map((tab) => (
      <li key={tab.id} className={layout === "stack" ? "flex-1" : undefined}>
        <TabItem tab={tab} active={tab.id === active} layout={layout} onSelect={onSelect} />
      </li>
    ));

  return (
    <>
      <FinchStrokeDefs />
      <nav
        aria-label="Mobile Bottom Navigation"
        style={style}
        className="finch-bar fixed inset-x-0 bottom-0 z-50 rounded-t-[28px] bg-(--finch-bar) px-2 pt-1.5 pb-[max(6px,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgb(0_0_0/0.16)] md:hidden"
      >
        <ul className="flex items-stretch">{tabs("stack")}</ul>
      </nav>
      <FinchMenuButton
        account={account}
        onClick={() => setMenuOpen(true)}
        className={floatingSpot.menu}
      />
      {menuOpen ? (
        <FinchMenu
          theme={theme}
          account={account}
          onClose={() => setMenuOpen(false)}
          onSelect={onSelect}
          tiles={menu?.tiles}
          more={menu?.more}
        />
      ) : null}
      <nav
        aria-label="Main Navigation"
        style={style}
        className="finch-bar pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center max-md:hidden"
      >
        <ul className="pointer-events-auto flex gap-1 rounded-full bg-(--finch-bar) p-1.5">
          {tabs("row")}
        </ul>
      </nav>
    </>
  );
}
