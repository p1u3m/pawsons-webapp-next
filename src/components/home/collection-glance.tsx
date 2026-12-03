"use client";

import Link from "next/link";
import { CaretRightIcon, LockIcon } from "@phosphor-icons/react";
import { SLOTS_PER_BOOK, countEarned } from "@/components/collect/book";
import { CollectIcon } from "@/components/collect/collect-icon";
import { ChibiStill } from "@/components/kit/kit";
import { finchCard } from "@/components/finch/finch-ui";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { FluentEmoji, type FluentEmojiName } from "@/components/finch/fluent-emoji";
import { slotTitle } from "@/lib/collect/hints";
import type { Slot } from "@/lib/collect/types";
import { useCollection } from "@/lib/collect/use-collection";
import { characters, type Character } from "@/lib/data";
import { T, useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

const BADGES = 5;
/** An item earned this recently wears a "new" tag. */
const NEW_FOR_MS = 3 * 24 * 60 * 60 * 1000;

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** A small label over each part of the card. */
function Label({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3">
      <h4 className="text-body-sm font-bold tracking-wide text-ink-muted">{children}</h4>
      {action}
    </div>
  );
}

function Stat({ emoji, value, label }: { emoji: FluentEmojiName; value: string; label: string }) {
  return (
    <li className="flex min-w-0 items-center gap-3">
      <FluentEmoji name={emoji} size={30} outline={false} className="shrink-0" />
      <span className="grid min-w-0">
        <span className="text-title leading-tight font-bold text-ink">{value}</span>
        <span className="truncate text-caption text-ink-muted">{label}</span>
      </span>
    </li>
  );
}

/**
 * Which badges to show: the newest earned first, then the locked ones closest to done, then the
 * ones that are not open yet.
 */
function pickBadges(slots: Slot[]): Slot[] {
  const earned = slots
    .filter((s) => s.state === "earned")
    .sort((a, b) => Date.parse(b.earnedAt ?? "") - Date.parse(a.earnedAt ?? ""));
  const share = (s: Slot) => (s.target > 0 ? s.current / s.target : 0);
  const locked = slots.filter((s) => s.state === "locked").sort((a, b) => share(b) - share(a));
  const soon = slots.filter((s) => s.state === "soon");
  return [...earned, ...locked, ...soon].slice(0, BADGES);
}

const stateWord = {
  earned: { th: "ได้แล้ว", en: "earned" },
  locked: { th: "ยังไม่ได้", en: "not yet" },
  soon: { th: "เร็ว ๆ นี้", en: "coming soon" },
} as const;

/** One round badge: colour when earned, a grey silhouette when locked, a dashed ring when soon. */
function Badge({ slot, character: c, now }: { slot: Slot; character: Character; now: number }) {
  const t = HOUSE_THEMES[c.house.id];
  const { lang, tr } = useT();
  const isNew =
    slot.state === "earned" && slot.earnedAt && now - Date.parse(slot.earnedAt) < NEW_FOR_MS;
  return (
    <li className="min-w-0">
      <Link
        href={`/collectibles/${c.type.toLowerCase()}`}
        aria-label={`${slotTitle(slot, lang)} ${stateWord[slot.state][lang]}`}
        style={
          slot.state === "earned"
            ? { backgroundColor: t.soft, boxShadow: `0 4px 0 ${t.page}` }
            : undefined
        }
        className={cn(
          "finch-press relative mx-auto grid aspect-square w-full max-w-18 place-items-center rounded-full",
          slot.state === "locked" && "bg-paper-soft shadow-[0_4px_0_rgb(0_0_0/0.08)]",
          slot.state === "soon" && "border-2 border-dashed border-line-strong text-ink-faint",
          focus,
        )}
      >
        {slot.state === "soon" ? (
          <LockIcon aria-hidden weight="bold" className="size-6" />
        ) : (
          <CollectIcon
            name={slot.item.icon}
            earned={slot.state === "earned"}
            className="size-[62%]"
          />
        )}
        {isNew ? (
          <span
            aria-hidden
            style={{ backgroundColor: t.bar }}
            className="absolute -top-1.5 -right-1 rounded-full px-1.5 text-caption leading-5 font-bold text-white"
          >
            {tr("ใหม่", "New")}
          </span>
        ) : null}
      </Link>
    </li>
  );
}

/**
 * The collection book at a glance on the home page: an overview of numbers, then a row of round
 * badges from the visitor's character's book. Visitors who are not signed in see what waits.
 */
export function CollectionGlance({ character: c }: { character: Character }) {
  const { status, slots } = useCollection();
  const bookHref = `/collectibles/${c.type.toLowerCase()}`;

  if (status === "guest") {
    // The sign-in button is in the prompt at the top of the section; here, only what waits.
    return (
      <Link
        href={bookHref}
        className={cn(finchCard, "finch-press flex items-center gap-4 p-4", focus)}
      >
        <span
          style={{ backgroundColor: HOUSE_THEMES[c.house.id].soft }}
          className="relative size-20 shrink-0 overflow-hidden rounded-(--finch-r-tile)"
        >
          <ChibiStill type={c.type} size={80} className="absolute inset-[10%] size-[80%]" />
        </span>
        <span className="grid gap-1">
          <span className="text-body font-bold text-ink">
            <T th="สมุดของ" en="" /> <span lang="en">{c.name}</span>
            <T
              th={` มี ${SLOTS_PER_BOOK} ช่องรอให้เก็บ`}
              en={`'s book has ${SLOTS_PER_BOOK} slots to fill`}
            />
          </span>
          <span className="text-body-sm text-ink-muted">
            <T
              th="เข้าสู่ระบบแล้วอ่านเรื่องเล่าหรือทำควิซ ของสะสมจะค่อย ๆ มาเติมทีละชิ้น"
              en="Sign in, then read stories or take the quiz, and your collection will fill up piece by piece."
            />
          </span>
        </span>
      </Link>
    );
  }
  if (status !== "ready") {
    return (
      <div
        aria-busy={status === "loading" ? true : undefined}
        className={cn(finchCard, "h-64 animate-pulse")}
      />
    );
  }

  return <CollectionGlanceView character={c} slots={slots} />;
}

/**
 * The signed-in card on its own: the overview numbers and the badge row, from every book's slots
 * (keyed by upper-case character type). Also drawn with sample slots on /dev/kit.
 */
export function CollectionGlanceView({
  character: c,
  slots,
  now = Date.now(),
}: {
  character: Character;
  slots: Map<string, Slot[]>;
  now?: number;
}) {
  const bookHref = `/collectibles/${c.type.toLowerCase()}`;
  const own = slots.get(c.type) ?? [];
  const earnedHere = countEarned(own);
  const total = [...slots.values()].reduce((sum, list) => sum + countEarned(list), 0);
  const started = [...slots.values()].filter((list) => countEarned(list) > 0).length;
  const left = own.filter((s) => s.state === "locked").length;
  const { tr } = useT();

  return (
    <div className={cn(finchCard, "grid gap-2 px-5 pt-2 pb-5")}>
      <Label>{tr("ภาพรวม", "Overview")}</Label>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-4">
        <Stat
          emoji="open_book"
          value={`${earnedHere}/${SLOTS_PER_BOOK}`}
          label={tr(`สมุดของ ${c.name}`, `${c.name}'s book`)}
        />
        <Stat
          emoji="trophy"
          value={`${total}`}
          label={tr("ชิ้นที่เก็บได้ทั้งหมด", "Collected in all")}
        />
        <Stat
          emoji="books"
          value={`${started}/${characters.length}`}
          label={tr("เล่มที่เริ่มเก็บ", "Books started")}
        />
        <Stat
          emoji="sparkles"
          value={`${left}`}
          label={tr("ชิ้นที่ยังรอในเล่มนี้", "Still waiting in this book")}
        />
      </ul>

      <div className="mt-3">
        <Label
          action={
            <Link
              href={bookHref}
              aria-label={tr(`เปิดสมุดของ ${c.name}`, `Open ${c.name}'s book`)}
              className={cn(
                "-mr-2 grid size-11 place-items-center rounded-full text-ink-muted hover:text-ink",
                focus,
              )}
            >
              <CaretRightIcon size={22} weight="bold" aria-hidden />
            </Link>
          }
        >
          {tr("ของสะสมของ", "Collection of")} <span lang="en">{c.name}</span>
        </Label>
        <ul className="grid grid-cols-5 gap-2.5 pt-1 pb-1">
          {pickBadges(own).map((slot) => (
            <Badge key={slot.item.id} slot={slot} character={c} now={now} />
          ))}
        </ul>
      </div>
    </div>
  );
}
