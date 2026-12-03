"use client";

import { useCallback, useState, type CSSProperties } from "react";
import Link from "next/link";
import { usePagePath, useT } from "@/lib/i18n/client";
import type { Translate } from "@/lib/i18n/lang";
import { cn } from "@/lib/utils";
import { FinchStrokeDefs, FluentEmoji, type FluentEmojiName } from "./fluent-emoji";
import { FinchMenu, FinchMenuButton, type MenuItem } from "./finch-menu";
import { FINCH_THEMES, FinchFab, floatingSpot, type FinchTabId } from "./finch-shared";
import { ShopDropdown, ShopSheet } from "./shop-picker";
import { SignInSheet } from "./sign-in-picker";

export { FINCH_THEMES, FinchFab, type FinchTabId };

export interface FinchTab {
  id: FinchTabId;
  href: string;
  label: string;
  /** The label in English. */
  en: string;
  emoji: FluentEmojiName;
}

export const FINCH_TABS: FinchTab[] = [
  { id: "home", href: "/", label: "หน้าแรก", en: "Home", emoji: "house" },
  {
    id: "characters",
    href: "/characters",
    label: "ตัวละคร",
    en: "Characters",
    emoji: "paw_prints",
  },
  { id: "houses", href: "/houses", label: "บ้าน", en: "Houses", emoji: "school" },
  { id: "contents", href: "/contents", label: "คอนเทนต์", en: "Stories", emoji: "open_book" },
  { id: "shop", href: "/shop", label: "ร้านค้า", en: "Shop", emoji: "wrapped_gift" },
  {
    id: "account",
    href: "/shop/orders",
    label: "บัญชี",
    en: "Account",
    emoji: "bust_in_silhouette",
  },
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
  /** Where each tab goes (the lab keeps its own copy of the site under /lab/finch). */
  hrefs?: Partial<Record<FinchTabId, string>>;
  /** Menu contents; without them the menu shows the lab's sample ones. */
  menu?: { tiles?: MenuItem[]; more?: MenuItem[] };
}

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function AccountPicture({ account, size }: { account: FinchAccount; size: number }) {
  if (account.state !== "in") return <FluentEmoji name="bust_in_silhouette" size={size} />;
  const style = { width: size, height: size } satisfies CSSProperties;
  return (
    <span
      style={style}
      className="grid shrink-0 place-items-center overflow-hidden rounded-full bg-(--finch-card) text-body-sm font-bold text-ink"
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

function tabLabel(tab: FinchTab, account: FinchAccount, tr: Translate) {
  if (tab.id !== "account") return tr(tab.label, tab.en);
  return account.state === "out" ? tr("ล็อกอิน", "Sign in") : tr("บัญชี", "Account");
}

function TabItem({
  tab,
  active,
  account,
  layout,
  onSelect,
  onOpenShop,
  shopOpen,
  onNavigate,
  href,
}: {
  href: string;
  /**
   * The shop tab opens a window with the two shops instead of going straight to /shop; signed
   * out, the account tab of the phone bar opens the sign-in sheet instead of going to /account.
   */
  onOpenShop?: () => void;
  shopOpen?: boolean;
  /** Any other tab: closes an open picker, also when it leads to the page already open. */
  onNavigate?: () => void;
  tab: FinchTab;
  active: boolean;
  account: FinchAccount;
  layout: "stack" | "row";
  onSelect?: (id: FinchTabId) => void;
}) {
  const { tr } = useT();
  const className = cn(
    "finch-tab group flex items-center justify-center rounded-(--finch-r-tile) font-semibold",
    layout === "stack"
      ? "min-h-16 w-full flex-col gap-0.5 px-0 pt-1.5 pb-1 text-caption whitespace-nowrap"
      : "min-h-12 flex-row gap-2 px-4 text-body-sm",
    active || shopOpen ? "bg-white/18 text-white" : "text-white hover:bg-white/10",
    focus,
  );
  const inner = (
    <>
      <span className="finch-emoji grid place-items-center" data-active={active}>
        {tab.id === "account" ? (
          <AccountPicture account={account} size={layout === "stack" ? 30 : 26} />
        ) : (
          <FluentEmoji name={tab.emoji} size={layout === "stack" ? 32 : 26} />
        )}
      </span>
      {/* Under lg the top pill shows icons only, so it clears the corner buttons. */}
      <span className={cn("leading-[1.2]", layout === "row" && "max-lg:sr-only")}>
        {tabLabel(tab, account, tr)}
      </span>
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
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      aria-haspopup={onOpenShop ? "dialog" : undefined}
      aria-expanded={onOpenShop ? Boolean(shopOpen) : undefined}
      onClick={(e) => {
        if (!onOpenShop) {
          onNavigate?.();
          return;
        }
        e.preventDefault();
        onOpenShop();
      }}
      className={className}
    >
      {inner}
    </Link>
  );
}

/**
 * Finch-style navigation. Phones: a floating bar at the bottom, big colour emoji over a label,
 * the active tab on a soft pill. md and up: the same tabs as a floating pill at the top.
 * The bar takes its colour from the section (`--finch-bar`).
 */
export function FinchNav({
  active,
  account,
  onSelect,
  theme: themeProp,
  hrefs,
  menu,
}: FinchNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  // The picker belongs to the page it was opened on, so going to any other page closes it.
  const pathname = usePagePath();
  const [picker, setPicker] = useState<{ kind: "shop" | "signIn"; on: string } | null>(null);
  const openKind = picker?.on === pathname ? picker.kind : null;
  const shopOpen = openKind === "shop";
  const signInOpen = openKind === "signIn";
  const toggle = (kind: "shop" | "signIn") =>
    setPicker((p) => (p?.on === pathname && p.kind === kind ? null : { kind, on: pathname }));
  const closeShop = useCallback(() => setPicker(null), []);
  // Signed out, the account tab of the phone bar opens the sign-in sheet (like the shop tab);
  // the top bar on a computer still goes to the /account page.
  const opensPicker = (id: FinchTabId) =>
    id === "shop"
      ? () => toggle("shop")
      : id === "account" && account.state === "out"
        ? () => toggle("signIn")
        : undefined;
  const isOpen = (id: FinchTabId) =>
    (id === "shop" && shopOpen) || (id === "account" && signInOpen);
  const theme = themeProp ?? FINCH_THEMES[active];
  const style = { "--finch-bar": theme.bar } as CSSProperties;
  const items = FINCH_TABS.map((tab) => (
    <li key={tab.id} className="flex-1 md:flex-none">
      <TabItem
        tab={tab}
        active={tab.id === active}
        account={account}
        layout="stack"
        href={hrefs?.[tab.id] ?? tab.href}
        onSelect={onSelect}
        onOpenShop={opensPicker(tab.id)}
        shopOpen={isOpen(tab.id)}
        onNavigate={closeShop}
      />
    </li>
  ));
  const rowItems = FINCH_TABS.map((tab) => (
    <li key={tab.id} className="relative">
      <TabItem
        tab={tab}
        active={tab.id === active}
        account={account}
        layout="row"
        href={hrefs?.[tab.id] ?? tab.href}
        onSelect={onSelect}
        onOpenShop={tab.id === "shop" ? opensPicker("shop") : undefined}
        shopOpen={tab.id === "shop" && shopOpen}
        onNavigate={closeShop}
      />
      {tab.id === "shop" && shopOpen ? <ShopDropdown onClose={closeShop} /> : null}
    </li>
  ));

  return (
    <>
      <FinchStrokeDefs />
      {openKind ? (
        // Dims the page on phones (clear on desktop); a tap outside closes the picker.
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={closeShop}
          className="fixed inset-0 z-40 cursor-default bg-black/45 md:bg-transparent"
        />
      ) : null}
      <nav
        aria-label="Mobile Bottom Navigation"
        style={style}
        className={cn(
          "finch-bar fixed inset-x-0 bottom-0 z-50 bg-(--finch-bar) px-2 pt-1.5 pb-[max(6px,env(safe-area-inset-bottom))] md:hidden",
          // Open, the shop sheet grows out of the bar: one shape with the sheet's rounded top.
          openKind ? "" : "rounded-t-[28px] shadow-[0_-4px_16px_rgb(0_0_0/0.16)]",
        )}
      >
        {shopOpen ? <ShopSheet onClose={closeShop} /> : null}
        {signInOpen ? <SignInSheet onClose={closeShop} /> : null}
        <ul className="flex items-stretch">{items}</ul>
      </nav>
      <FinchMenuButton
        onClick={() => {
          closeShop();
          setMenuOpen(true);
        }}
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
          {rowItems}
        </ul>
      </nav>
    </>
  );
}
