import { cn } from "@/lib/utils";
import "./finch.css";

/** The four tabs, plus the shop and account sections, which are reached from the profile menu. */
export type FinchTabId = "home" | "together" | "map" | "contents" | "shop" | "account";

/**
 * The main pages (home, characters, houses, contents, shop, account) hold characters of every
 * house, so they keep one static look that belongs to no house: a warm cream page with an espresso-
 * brown nav. House pages swap in their own HOUSE_THEMES (colour page).
 * White labels on the bar pass 4.5:1 (also on the translucent active pill).
 */
const STATIC = { bar: "#4a3b2a", page: "#faf3e3" } as const;

export const FINCH_THEMES: Record<FinchTabId, { bar: string; page: string }> = {
  home: STATIC,
  together: STATIC,
  map: STATIC,
  contents: STATIC,
  shop: STATIC,
  account: STATIC,
};

/** The corner buttons that float over every page (menu, back, cart): one round shape. */
export const floatingButton =
  "finch-fab grid size-12 place-items-center rounded-full bg-(--finch-card) text-ink shadow-(--finch-ledge-sm) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/**
 * Where they sit: back in the top left corner, the profile button (which opens the menu with the
 * shop, orders and language) in the top right, and the cart or orders just left of it.
 */
export const floatingSpot = {
  menu: "fixed top-4 right-4 z-50",
  back: "fixed top-4 left-4 z-50",
  end: "fixed top-4 right-[76px] z-50",
} as const;

/** Round floating button on the page (close, settings), like Finch's corner buttons. */
export function FinchFab({
  children,
  label,
  onClick,
  className,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "finch-fab grid size-12 place-items-center rounded-full bg-white/85 shadow-(--finch-ledge-sm)",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        className,
      )}
    >
      {children}
    </button>
  );
}

/**
 * Each house keeps its own colours: the bar (also the accent for text, pills and buttons, 4.5:1
 * on white and on the soft tint), the page, and a soft card tint.
 */
export const HOUSE_THEMES = {
  lavender: { bar: "#694a97", page: "#c4b3ee", soft: "#f3edff" },
  clover: { bar: "#226543", page: "#98e8a8", soft: "#e2ffed" },
  "forget-me-not": { bar: "#295a9a", page: "#a7d4ee", soft: "#d3f5ff" },
  dandelion: { bar: "#834c12", page: "#ffe066", soft: "#fff2ac" },
} as const;

export type HouseId = keyof typeof HOUSE_THEMES;
