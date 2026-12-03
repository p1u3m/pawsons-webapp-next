"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CaretLeftIcon, CoinIcon, HouseSimpleIcon } from "@phosphor-icons/react";
import { chipButton } from "@/components/paper-ui";
import { pillButton } from "@/components/pill-button";
import { FluentEmoji } from "@/components/finch/fluent-emoji";
import { Notice } from "@/components/kit/kit";
import { Page, PageHeader } from "@/components/layout/page-layout";
import { useT } from "@/lib/i18n/client";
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
  const { tr } = useT();
  if (!status) return null;
  return (
    <span className={cn(sideButton, "font-bold")}>
      <CoinIcon size={20} weight="fill" aria-hidden className="text-amber-500" />
      <span data-testid="menu-coins">{status.balance}</span>
      <span className="sr-only">{tr("เหรียญ", "coins")}</span>
    </span>
  );
}

/** The page's header, as on every page: the title, then the other coin page and the balance. */
function PageBar({ title, lead, left }: { title: string; lead?: string; left: React.ReactNode }) {
  const { tr } = useT();
  return (
    <PageHeader
      eyebrow={tr("เหรียญ", "Coins")}
      emoji="sparkles"
      title={title}
      lead={lead}
      actions={
        <>
          {left}
          <BalancePill />
        </>
      }
    />
  );
}

/** How coins are earned, with the one action that fits: sign in, or take today's coin. */
function EarnCard() {
  const { status, signedIn, loading } = useCoins();
  const { tr } = useT();
  let action: React.ReactNode = null;
  if (!loading && !signedIn) {
    action = (
      <a href={signInHref("/shop/coins")} className={pillButton({ size: "sm" })}>
        {tr("เข้าสู่ระบบเพื่อเก็บเหรียญ", "Sign in to collect coins")}
      </a>
    );
  } else if (status && !status.checked_today) {
    action = (
      <Link href="/#coins" className={pillButton({ size: "sm" })}>
        {tr("รับเหรียญวันนี้", "Collect today's coin")}
      </Link>
    );
  }
  return (
    <section
      aria-label={tr("วิธีเก็บเหรียญ", "How to earn coins")}
      className="flex flex-wrap items-center gap-4 rounded-card-sm bg-cream p-4 md:p-5"
    >
      <FluentEmoji name="tear-off_calendar" size={48} className="shrink-0" />
      <div className="grid min-w-0 flex-1 basis-56 gap-0.5">
        <p className="text-body font-bold">
          {tr("เช็กอินที่หน้าแรกวันละ 1 เหรียญ", "Check in on the home page for 1 coin a day")}
        </p>
        <p className="text-body-sm text-ink-soft">
          {tr("ครบ 7 วันติดกันได้โบนัสอีก 3 เหรียญ", "7 days in a row earns 3 bonus coins")}
        </p>
      </div>
      {action}
    </section>
  );
}

/** One item, shaped like the merch cards: a square picture, the name, and the price or a tag. */
function ItemCard({ item, onOpen }: { item: Item; onOpen: () => void }) {
  const { owned } = useCoins();
  const { tr } = useT();
  const has = owned.has(item.id);
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${item.name} ${has ? tr("มีแล้ว", "owned") : tr(`${item.price} เหรียญ`, `${item.price} coins`)}`}
      className="flex w-full min-w-0 flex-col rounded-card-sm bg-cream p-1.5 text-left text-ink press-card [--depth:3px] md:p-2.5"
    >
      <span className="relative grid aspect-square place-items-center rounded-tile bg-paper-soft">
        <FluentEmoji name={emojiName(item.icon)} size={96} className="size-1/2" />
        {has ? (
          <span className="absolute top-2 left-2 rounded-full bg-ink px-2.5 py-0.5 text-caption font-semibold text-cream">
            {tr("มีแล้ว", "Owned")}
          </span>
        ) : null}
      </span>
      <span className="grid grid-cols-1 gap-1.5 px-1.5 pt-2.5 pb-1.5 md:px-2 md:pt-3.5 md:pb-2">
        <span className="line-clamp-2 text-body font-bold text-pretty">{item.name}</span>
        <span className="inline-flex items-center gap-1 text-body-sm font-bold">
          <CoinIcon size={18} weight="fill" aria-hidden className="text-amber-500" />
          {tr(`${item.price} เหรียญ`, `${item.price} coins`)}
        </span>
      </span>
    </button>
  );
}

/** A tapped item, up close: what it is and the swap, after one more tap. */
function ItemDialog({ item, onClose }: { item: Item; onClose: () => void }) {
  const { owned, status, signedIn, busy, buy } = useCoins();
  const { tr } = useT();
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
        {tr("เข้าสู่ระบบเพื่อแลก", "Sign in to trade")}
      </a>
    );
  } else if (has) {
    action = (
      <Link href="/shop/coins/room" className={cn(pillButton({ variant: "secondary" }), "w-full")}>
        {tr("มีแล้ว ไปจัดห้อง", "Owned: arrange your room")}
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
        aria-label={tr(
          `แลก${item.name} ${item.price} เหรียญ`,
          `Get the ${item.name} for ${item.price} coins`,
        )}
        className={cn(pillButton(), "w-full disabled:opacity-50")}
      >
        <CoinIcon size={20} weight="fill" aria-hidden />
        {short
          ? tr(
              `ยังขาดอีก ${item.price - (status?.balance ?? 0)} เหรียญ`,
              `${item.price - (status?.balance ?? 0)} more coins needed`,
            )
          : tr(`แลก ${item.price} เหรียญ`, `Trade ${item.price} coins`)}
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
            {tr("ปิด", "Close")}
          </button>
        </div>
      </div>
    </div>
  );
}

function Shelf() {
  const { items, message } = useCoins();
  const [open, setOpen] = useState<Item | null>(null);
  const { tr } = useT();
  return (
    <section aria-label={tr("รายการของแต่งห้อง", "Room decorations")} className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed="true" className={chipButton}>
          {tr("ของแต่งห้อง", "Room decorations")}
        </button>
        <button type="button" disabled className={cn(chipButton, "opacity-60")}>
          {tr("ชุด เร็ว ๆ นี้", "Outfits, coming soon")}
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
  const { tr } = useT();
  return (
    <CoinsProvider>
      <Page className="md:gap-8">
        <PageBar
          title={tr("ของแต่งห้อง", "Room decorations")}
          lead={tr(
            "แลกเหรียญเป็นของชิ้นเล็ก ๆ ไว้วางในห้องของเพื่อนคุณ",
            "Trade coins for little things to put in your friend's room.",
          )}
          left={
            <Link href="/shop/coins/room" className={sideButton}>
              <HouseSimpleIcon size={20} weight="bold" aria-hidden />
              {tr("ของในห้อง", "In my room")}
            </Link>
          }
        />
        <EarnCard />
        <Shelf />
      </Page>
    </CoinsProvider>
  );
}

/* What the member owns (/shop/coins/room) ------------------------------------------------------ */

function SignInNote({ next }: { next: string }) {
  const { signedIn, loading } = useCoins();
  const { tr } = useT();
  if (loading || signedIn) return null;
  return (
    <section className="grid justify-items-center gap-3 rounded-card-sm bg-cream p-6 text-center">
      <FluentEmoji name="tear-off_calendar" size={64} />
      <h2 className="text-lead font-bold">
        {tr("เข้าสู่ระบบเพื่อเก็บเหรียญ", "Sign in to collect coins")}
      </h2>
      <p className="max-w-[36ch] text-body-sm text-ink-soft">
        {tr(
          "เช็กอินที่หน้าแรกวันละ 1 เหรียญ แล้วเอามาแลกของแต่งห้องของเพื่อนคุณ",
          "Check in on the home page for 1 coin a day, then trade them for things for your friend's room.",
        )}
      </p>
      <a href={signInHref(next)} className={pillButton({ size: "sm" })}>
        {tr("เข้าสู่ระบบ", "Sign in")}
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
  const { tr } = useT();
  return (
    <CoinsProvider>
      <Page className="md:gap-8">
        <PageBar
          title={tr("ของในห้อง", "In my room")}
          lead={tr("เลือกว่าจะวางชิ้นไหนไว้ในห้อง", "Choose what stands in the room.")}
          left={
            <Link href="/shop/coins" className={sideButton}>
              <CaretLeftIcon size={20} weight="bold" aria-hidden />
              {tr("กลับไปที่ร้าน", "Back to the shop")}
            </Link>
          }
        />
        <SignInNote next="/shop/coins/room" />
        <RoomList />
      </Page>
    </CoinsProvider>
  );
}
