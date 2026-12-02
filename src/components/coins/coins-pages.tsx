"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CaretLeftIcon, CoinIcon, HouseSimpleIcon } from "@phosphor-icons/react";
import { chipButton } from "@/components/paper-ui";
import { pillButton } from "@/components/pill-button";
import { FluentEmoji } from "@/components/finch/fluent-emoji";
import { Notice } from "@/components/kit/kit";
import { cn } from "@/lib/utils";
import { CoinsProvider, emojiName, MyItems, useCoins, type Item } from "./coins";

function signInHref(next: string) {
  return `/auth/google?next=${encodeURIComponent(next)}`;
}

/* The shop (/shop/coins) ----------------------------------------------------------------------- */

const sideButton = cn(
  pillButton({ variant: "secondary", size: "sm" }),
  "min-h-11 gap-2 px-3 md:px-[18px]",
);

/** The member's coins, top right of the page. */
function BalancePill() {
  const { status } = useCoins();
  if (!status) return null;
  return (
    <span className={cn(sideButton, "font-bold")}>
      <CoinIcon size={20} weight="fill" aria-hidden className="text-amber-500" />
      <span data-testid="menu-coins">{status.balance}</span>
      <span className="sr-only">เหรียญ</span>
    </span>
  );
}

/** The page's bar: a button on the left, the title in the middle (not big), the coins on the right. */
function PageBar({ title, left }: { title: string; left: React.ReactNode }) {
  return (
    <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
      <div className="justify-self-start">{left}</div>
      <h1 className="text-title font-bold">{title}</h1>
      <div className="justify-self-end">
        <BalancePill />
      </div>
    </header>
  );
}

/** How coins are earned, with the one action that fits: sign in, or take today's coin. */
function EarnCard() {
  const { status, signedIn, loading } = useCoins();
  let action: React.ReactNode = null;
  if (!loading && !signedIn) {
    action = (
      <a href={signInHref("/shop/coins")} className={pillButton({ size: "sm" })}>
        เข้าสู่ระบบเพื่อเก็บเหรียญ
      </a>
    );
  } else if (status && !status.checked_today) {
    action = (
      <Link href="/#coins" className={pillButton({ size: "sm" })}>
        รับเหรียญวันนี้
      </Link>
    );
  }
  return (
    <section
      aria-label="วิธีเก็บเหรียญ"
      className="flex flex-wrap items-center gap-4 rounded-card-sm bg-cream p-4 md:p-5"
    >
      <FluentEmoji name="tear-off_calendar" size={48} className="shrink-0" />
      <div className="grid min-w-0 flex-1 basis-56 gap-0.5">
        <p className="text-body font-bold">เช็กอินที่หน้าแรกวันละ 1 เหรียญ</p>
        <p className="text-body-sm text-ink-soft">ครบ 7 วันติดกันได้โบนัสอีก 3 เหรียญ</p>
      </div>
      {action}
    </section>
  );
}

/** One item, shaped like the merch cards: a square picture, the name, and the price or a tag. */
function ItemCard({ item, onOpen }: { item: Item; onOpen: () => void }) {
  const { owned } = useCoins();
  const has = owned.has(item.id);
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${item.name} ${has ? "มีแล้ว" : `${item.price} เหรียญ`}`}
      className="flex w-full min-w-0 flex-col rounded-card-sm bg-cream p-1.5 text-left text-ink press-card [--depth:3px] md:p-2.5"
    >
      <span className="relative grid aspect-square place-items-center rounded-tile bg-paper-soft">
        <FluentEmoji name={emojiName(item.icon)} size={96} className="size-1/2" />
        {has ? (
          <span className="absolute top-2 left-2 rounded-full bg-ink px-2.5 py-0.5 text-caption font-semibold text-cream">
            มีแล้ว
          </span>
        ) : null}
      </span>
      <span className="grid grid-cols-1 gap-1.5 px-1.5 pt-2.5 pb-1.5 md:px-2 md:pt-3.5 md:pb-2">
        <span className="line-clamp-2 text-body font-bold text-pretty">{item.name}</span>
        <span className="inline-flex items-center gap-1 text-body-sm font-bold">
          <CoinIcon size={18} weight="fill" aria-hidden className="text-amber-500" />
          {item.price} เหรียญ
        </span>
      </span>
    </button>
  );
}

/** A tapped item, up close: what it is and the swap, after one more tap. */
function ItemDialog({ item, onClose }: { item: Item; onClose: () => void }) {
  const { owned, status, signedIn, busy, buy } = useCoins();
  const has = owned.has(item.id);
  const short = status ? status.balance < item.price : true;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  let action: React.ReactNode;
  if (!signedIn) {
    action = (
      <a href={signInHref("/shop/coins")} className={cn(pillButton(), "w-full")}>
        เข้าสู่ระบบเพื่อแลก
      </a>
    );
  } else if (has) {
    action = (
      <Link href="/shop/coins/room" className={cn(pillButton({ variant: "secondary" }), "w-full")}>
        มีแล้ว ไปจัดห้อง
      </Link>
    );
  } else {
    action = (
      <button
        type="button"
        autoFocus
        disabled={busy || short}
        onClick={async () => {
          await buy(item.id);
          onClose();
        }}
        aria-label={`แลก${item.name} ${item.price} เหรียญ`}
        className={cn(pillButton(), "w-full disabled:opacity-50")}
      >
        <CoinIcon size={20} weight="fill" aria-hidden />
        {short
          ? `ยังขาดอีก ${item.price - (status?.balance ?? 0)} เหรียญ`
          : `แลก ${item.price} เหรียญ`}
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-ink/45"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="item-dialog-title"
        className="relative grid w-full max-w-sm justify-items-center gap-3 rounded-card-sm bg-cream p-6 text-center text-ink shadow-card"
      >
        <span className="grid size-36 place-items-center rounded-tile bg-paper-soft">
          <FluentEmoji name={emojiName(item.icon)} size={96} />
        </span>
        <h2 id="item-dialog-title" className="text-title font-bold">
          {item.name}
        </h2>
        {item.description ? <p className="text-body text-ink-soft">{item.description}</p> : null}
        <div className="mt-2 grid w-full gap-2">
          {action}
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-full text-body-sm font-semibold text-ink-soft hover:bg-paper-soft"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
}

function Shelf() {
  const { items, message } = useCoins();
  const [open, setOpen] = useState<Item | null>(null);
  return (
    <section aria-label="รายการของแต่งห้อง" className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed="true" className={chipButton}>
          ของแต่งห้อง
        </button>
        <button type="button" disabled className={cn(chipButton, "opacity-60")}>
          ชุด เร็ว ๆ นี้
        </button>
      </div>
      {message ? (
        <Notice tone={message.tone} announce>
          {message.text}
        </Notice>
      ) : null}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.map((item) => (
          <li key={item.id} className="flex">
            <ItemCard item={item} onOpen={() => setOpen(item)} />
          </li>
        ))}
      </ul>
      {open ? <ItemDialog item={open} onClose={() => setOpen(null)} /> : null}
    </section>
  );
}

/** /shop/coins: room decorations for coins, laid out like the merch shop under the site's bars. */
export function CoinShop() {
  return (
    <CoinsProvider>
      <div className="wrap grid gap-6 pt-6 pb-16 md:gap-8 md:pt-10">
        <PageBar
          title="ของแต่งห้อง"
          left={
            <Link href="/shop/coins/room" aria-label="ของในห้อง" className={sideButton}>
              <HouseSimpleIcon size={20} weight="bold" aria-hidden />
              <span className="hidden md:inline">ของในห้อง</span>
            </Link>
          }
        />
        <EarnCard />
        <Shelf />
      </div>
    </CoinsProvider>
  );
}

/* What the member owns (/shop/coins/room) ------------------------------------------------------ */

function SignInNote({ next }: { next: string }) {
  const { signedIn, loading } = useCoins();
  if (loading || signedIn) return null;
  return (
    <section className="grid justify-items-center gap-3 rounded-card-sm bg-cream p-6 text-center">
      <FluentEmoji name="tear-off_calendar" size={64} />
      <h2 className="text-lead font-bold">เข้าสู่ระบบเพื่อเก็บเหรียญ</h2>
      <p className="max-w-[36ch] text-body-sm text-ink-soft">
        เช็กอินที่หน้าแรกวันละ 1 เหรียญ แล้วเอามาแลกของแต่งห้องของเพื่อนคุณ
      </p>
      <a href={signInHref(next)} className={pillButton({ size: "sm" })}>
        เข้าสู่ระบบ
      </a>
    </section>
  );
}

function RoomList() {
  const { signedIn, loading } = useCoins();
  if (loading) {
    return <div className="h-40 animate-pulse rounded-card-sm bg-cream" aria-busy="true" />;
  }
  return signedIn ? <MyItems /> : null;
}

/** /shop/coins/room: choose which owned items stand in the room. */
export function RoomItemsView() {
  return (
    <CoinsProvider>
      <div className="wrap grid gap-6 pt-6 pb-16 md:gap-8 md:pt-10">
        <PageBar
          title="ของในห้อง"
          left={
            <Link href="/shop/coins" aria-label="กลับไปที่ร้าน" className={sideButton}>
              <CaretLeftIcon size={20} weight="bold" aria-hidden />
              <span className="hidden md:inline">กลับไปที่ร้าน</span>
            </Link>
          }
        />
        <p className="-mt-2 text-center text-body-sm text-ink-soft">
          เลือกว่าจะวางชิ้นไหนไว้ในห้อง
        </p>
        <SignInNote next="/shop/coins/room" />
        <RoomList />
      </div>
    </CoinsProvider>
  );
}
