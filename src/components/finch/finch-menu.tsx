"use client";

import { useEffect, type CSSProperties } from "react";
import Link from "next/link";
import { CaretLeftIcon, CaretRightIcon, ListIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { FluentEmoji, type FluentEmojiName } from "./fluent-emoji";
import { FinchFab, type FinchTabId } from "./finch-shared";

export interface MenuLink {
  label: string;
  hint?: string;
  href: string;
  /** The section this opens, so the lab can switch to it without leaving the page. */
  tab?: FinchTabId;
}

/** Things that are not a tab on the bar. Big tiles use colour emoji; plain rows use Phosphor. */
export type MenuItem = MenuLink & { emoji: FluentEmojiName };

export const LAB_TILES: MenuItem[] = [
  { label: "ทำควิซ", href: "/quiz", emoji: "crystal_ball" },
  { label: "ออเดอร์ของฉัน", href: "/shop/orders", emoji: "package" },
  { label: "ชวนเพื่อน", href: "/quiz", emoji: "envelope" },
  { label: "คุยกับเรา", href: "/", emoji: "megaphone" },
];

export const LAB_MORE: MenuItem[] = [
  { label: "ตั้งค่า", href: "/", emoji: "gear" },
  { label: "เกี่ยวกับ Pawsons", href: "/", emoji: "information" },
  { label: "ข้อกำหนดการใช้งาน", href: "/", emoji: "scroll" },
  { label: "นโยบายความเป็นส่วนตัว", href: "/", emoji: "locked" },
];

const card = "rounded-(--finch-r-card) bg-(--finch-card) shadow-(--finch-ledge)";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** The three-bar button, top left. Same round shape as the other floating buttons. */
export function FinchMenuButton({
  onClick,
  className,
}: {
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label="เปิดเมนู"
      aria-haspopup="dialog"
      onClick={onClick}
      className={cn(
        "finch-fab grid size-12 place-items-center rounded-full bg-(--finch-card) shadow-(--finch-ledge-sm)",
        focus,
        className,
      )}
    >
      <ListIcon size={26} weight="bold" aria-hidden="true" className="text-ink" />
    </button>
  );
}

/** A destination: a real link, or (in the lab, where `onSelect` is given) a button. */
function Row({
  item,
  className,
  children,
  onSelect,
  onClose,
}: {
  item: MenuLink;
  className: string;
  children: React.ReactNode;
  onSelect?: (id: FinchTabId) => void;
  onClose: () => void;
}) {
  if (!onSelect) {
    return (
      <Link href={item.href} onClick={onClose} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={() => {
        if (item.tab) onSelect(item.tab);
        onClose();
      }}
      className={className}
    >
      {children}
    </button>
  );
}

/** Phones: the big menu that the three-bar button opens (Finch's "More" page). */
export function FinchMenu({
  theme,
  onClose,
  onSelect,
  tiles = LAB_TILES,
  more = LAB_MORE,
}: {
  theme: { bar: string; page: string };
  onClose: () => void;
  onSelect?: (id: FinchTabId) => void;
  /** The big tiles and the plain rows; the lab shows sample ones. */
  tiles?: MenuItem[];
  more?: MenuItem[];
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="เมนู"
      style={{ "--finch-bar": theme.bar, backgroundColor: theme.page } as CSSProperties}
      className="finch-menu fixed inset-0 z-[60] overflow-y-auto px-4 pt-20 pb-10"
    >
      <FinchFab label="ปิดเมนู" onClick={onClose} className="fixed top-4 left-4 z-[61]">
        <CaretLeftIcon size={26} weight="bold" aria-hidden="true" className="text-ink" />
      </FinchFab>

      <div className="mx-auto grid max-w-md gap-4">
        <ul className="grid grid-cols-2 gap-3">
          {tiles.map((item) => (
            <li key={item.label}>
              <Row
                item={item}
                onSelect={onSelect}
                onClose={onClose}
                className={cn(
                  card,
                  "finch-tile flex min-h-20 w-full items-center gap-3 px-4 text-left text-body font-bold text-ink",
                  focus,
                )}
              >
                <FluentEmoji name={item.emoji} size={40} className="shrink-0" />
                <span className="leading-[1.25]">{item.label}</span>
              </Row>
            </li>
          ))}
        </ul>

        <section className="flex items-center gap-3 rounded-(--finch-r-card) bg-(--finch-bar) p-5 text-white shadow-(--finch-ledge-color)">
          <div className="grid min-w-0 flex-1 gap-1">
            <h2 className="text-lead font-bold text-white">คุณคือตัวละครไหน?</h2>
            <p className="text-body-sm text-white/90">ทำควิซสั้นๆ แล้วมาเจอเพื่อนตัวน้อยของคุณ</p>
          </div>
          <Row
            item={{ label: "เริ่มเลย", href: "/quiz" }}
            onSelect={onSelect}
            onClose={onClose}
            className={cn(
              "finch-tile min-h-11 shrink-0 rounded-full bg-white px-4 text-body-sm font-bold text-ink shadow-(--finch-ledge-color)",
              focus,
            )}
          >
            เริ่มเลย
          </Row>
        </section>

        {more.length ? (
          <h2 className="px-2 pt-2 text-body-sm font-bold tracking-wide text-ink/70">เพิ่มเติม</h2>
        ) : null}
        <ul className={cn(card, "overflow-hidden", more.length ? "" : "hidden")}>
          {more.map((item, i) => (
            <li key={item.label} className={i > 0 ? "border-t border-black/8" : undefined}>
              <Row
                item={item}
                onSelect={onSelect}
                onClose={onClose}
                className={cn("flex min-h-14 w-full items-center gap-3 px-4 text-left", focus)}
              >
                <FluentEmoji name={item.emoji} size={32} className="shrink-0" />
                <span className="grid min-w-0 flex-1">
                  <span className="text-body font-bold text-ink">{item.label}</span>
                  {item.hint ? (
                    <span className="text-body-sm text-ink-muted">{item.hint}</span>
                  ) : null}
                </span>
                <CaretRightIcon
                  size={18}
                  weight="bold"
                  aria-hidden="true"
                  className="shrink-0 text-ink-muted"
                />
              </Row>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
