"use client";

import { useEffect, type CSSProperties } from "react";
import Link from "next/link";
import { CaretLeftIcon, CaretRightIcon, ListIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { FluentEmoji, type FluentEmojiName } from "./fluent-emoji";
import { BannerCard, ChibiStill, kitButton } from "@/components/kit/kit";
import type { FinchAccount } from "./finch-nav";
import { FinchFab, floatingButton, type FinchTabId } from "./finch-shared";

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
      className={cn(floatingButton, className)}
    >
      <ListIcon size={26} weight="bold" aria-hidden="true" />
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

/** Who is here: picture and name with a way to the account page, or the way in. */
function AccountCard({
  account,
  onSelect,
  onClose,
}: {
  account: FinchAccount;
  onSelect?: (id: FinchTabId) => void;
  onClose: () => void;
}) {
  if (account.state === "loading") {
    return <div aria-hidden className={cn(card, "h-20 animate-pulse")} />;
  }
  if (account.state === "out") {
    const next = typeof window === "undefined" ? "/" : window.location.pathname;
    return (
      <section className={cn(card, "flex items-center gap-4 p-4")}>
        <FluentEmoji name="bust_in_silhouette" size={48} className="shrink-0" />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h2 className="text-body font-bold text-ink">ยังไม่ได้เข้าสู่ระบบ</h2>
          <p className="text-body-sm text-ink-muted">เก็บของสะสม เหรียญ และออเดอร์ไว้ในบัญชี</p>
        </div>
        <a
          href={`/auth/google?next=${encodeURIComponent(next)}`}
          className={cn(kitButton({ size: "sm" }), "shrink-0")}
        >
          เข้าสู่ระบบ
        </a>
      </section>
    );
  }
  return (
    <Row
      item={{ label: "บัญชี", href: "/account", tab: "account" }}
      onSelect={onSelect}
      onClose={onClose}
      className={cn(card, "finch-tile flex w-full items-center gap-4 p-4 text-left", focus)}
    >
      <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-paper-soft text-title font-bold text-ink">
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
      <span className="grid min-w-0 flex-1">
        <span className="truncate text-lead font-bold text-ink">{account.name}</span>
        <span className="text-body-sm text-ink-muted">ดูบัญชีของฉัน</span>
      </span>
      <CaretRightIcon
        size={20}
        weight="bold"
        aria-hidden="true"
        className="shrink-0 text-ink-muted"
      />
    </Row>
  );
}

/** A small label over a group in the menu. */
function GroupLabel({ children }: { children: React.ReactNode }) {
  return <h2 className="px-2 pt-2 text-body-sm font-bold tracking-wide text-ink/70">{children}</h2>;
}

/**
 * The big menu that the three-bar button opens (Finch's "More" page): who is signed in, the
 * member's own places as tiles, the quiz invitation, then the rest as plain rows.
 */
export function FinchMenu({
  theme,
  onClose,
  onSelect,
  account = { state: "out" },
  tiles = LAB_TILES,
  more = LAB_MORE,
}: {
  theme: { bar: string; page: string };
  onClose: () => void;
  onSelect?: (id: FinchTabId) => void;
  account?: FinchAccount;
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

      <div className="mx-auto grid max-w-md gap-3">
        <AccountCard account={account} onSelect={onSelect} onClose={onClose} />

        {tiles.length ? <GroupLabel>ของฉัน</GroupLabel> : null}
        <ul className="grid grid-cols-2 gap-3">
          {tiles.map((item) => (
            <li key={item.label}>
              <Row
                item={item}
                onSelect={onSelect}
                onClose={onClose}
                className={cn(
                  card,
                  "finch-tile grid min-h-28 w-full content-center justify-items-start gap-2 p-4 text-left text-ink",
                  focus,
                )}
              >
                <FluentEmoji name={item.emoji} size={40} className="shrink-0" />
                <span className="grid gap-0.5">
                  <span className="text-body leading-[1.25] font-bold">{item.label}</span>
                  {item.hint ? (
                    <span className="text-caption text-ink-muted">{item.hint}</span>
                  ) : null}
                </span>
              </Row>
            </li>
          ))}
        </ul>

        <div className="pt-2">
          <BannerCard
            title="คุณคือตัวละครไหน?"
            text="ตอบคำถามสั้น ๆ แล้วมาเจอเพื่อนตัวน้อยของคุณ"
            art={<ChibiStill type="INFP" size={176} />}
            action={
              <Row
                item={{ label: "เริ่มทำควิซ", href: "/quiz" }}
                onSelect={onSelect}
                onClose={onClose}
                className={kitButton({ tone: "white", size: "sm" })}
              >
                เริ่มทำควิซ
              </Row>
            }
          />
        </div>

        {more.length ? <GroupLabel>เพิ่มเติม</GroupLabel> : null}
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
