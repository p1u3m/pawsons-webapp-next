"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useT } from "@/lib/i18n/client";
import type { Translate } from "@/lib/i18n/lang";
import { cn } from "@/lib/utils";
import { FluentEmoji, type FluentEmojiName } from "./fluent-emoji";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** The two shops, each on its own page: merch in baht, room decorations for coins. */
const shops = (
  tr: Translate,
): { href: string; emoji: FluentEmojiName; title: string; hint: string }[] => [
  {
    href: "/shop",
    emoji: "shopping_cart",
    title: tr("ของจากเพื่อน ๆ", "From the friends"),
    hint: tr("สติ๊กเกอร์ โปสการ์ด", "Stickers, postcards"),
  },
  {
    href: "/shop/coins",
    emoji: "teddy_bear",
    title: tr("ของแต่งห้อง", "Room decor"),
    hint: tr("แลกด้วยเหรียญ", "Trade for coins"),
  },
];

/** Escape closes, and the first choice takes the focus when the picker opens. */
function usePicker(onClose: () => void) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    box.current?.querySelector("a")?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return box;
}

/**
 * Phones: a panel in the bar's colour that rises out of the bottom bar, the shop tab picked below
 * it. Render it inside the bottom <nav>; FinchNav dims the page behind.
 */
export function ShopSheet({ onClose }: { onClose: () => void }) {
  const box = usePicker(onClose);
  const { tr } = useT();
  return (
    <div
      ref={box}
      role="dialog"
      aria-labelledby="shop-sheet-title"
      className="absolute inset-x-0 bottom-full grid justify-items-center gap-4 rounded-t-[28px] bg-(--finch-bar) px-5 pt-6 pb-5"
    >
      <h2
        id="shop-sheet-title"
        className="rounded-md bg-yellow-300 px-8 py-1.5 text-title font-bold text-amber-ink shadow-[0_3px_0_rgb(0_0_0/0.15)]"
      >
        {tr("ร้านค้า", "Shop")}
      </h2>
      <div className="grid w-full grid-cols-2 gap-3">
        {shops(tr).map((shop) => (
          <Link
            key={shop.href}
            href={shop.href}
            onClick={onClose}
            className={cn(
              "finch-tile grid justify-items-center gap-1 rounded-(--finch-r-card) bg-white px-2 py-4 text-center text-ink shadow-(--finch-ledge)",
              focus,
            )}
          >
            <FluentEmoji name={shop.emoji} size={48} />
            <span className="text-body font-bold">{shop.title}</span>
            <span className="text-caption text-ink-muted">{shop.hint}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

/** md and up: a small card that drops down under the shop tab of the top bar. */
export function ShopDropdown({ onClose }: { onClose: () => void }) {
  const box = usePicker(onClose);
  const { tr } = useT();
  return (
    <div
      ref={box}
      role="dialog"
      aria-labelledby="shop-dropdown-title"
      className="absolute top-full right-0 mt-3 grid w-72 gap-1 rounded-(--finch-r-card) bg-white p-2 text-ink shadow-[0_12px_32px_rgb(0_0_0/0.18)]"
    >
      <h2 id="shop-dropdown-title" className="px-3 pt-2 pb-1 text-body-sm font-bold text-ink-muted">
        {tr("ร้านค้า", "Shop")}
      </h2>
      {shops(tr).map((shop) => (
        <Link
          key={shop.href}
          href={shop.href}
          onClick={onClose}
          className={cn(
            "flex min-h-14 items-center gap-3 rounded-(--finch-r-tile) px-3 hover:bg-paper-soft",
            focus,
          )}
        >
          <FluentEmoji name={shop.emoji} size={36} className="shrink-0" />
          <span className="grid">
            <span className="text-body font-bold">{shop.title}</span>
            <span className="text-body-sm text-ink-muted">{shop.hint}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
