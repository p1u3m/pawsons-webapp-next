"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckIcon } from "@phosphor-icons/react";
import { BookError, SignInCard, SLOTS_PER_BOOK, countEarned } from "@/components/collect/book";
import { progressFill, progressTrack } from "@/components/collect/book-styles";
import { latestEarned, nextSteps } from "@/components/collect/character-collection";
import { FriendFace } from "@/components/character-ui";
import { CollectIcon } from "@/components/collect/collect-icon";
import { Chibi, finchCard } from "@/components/finch/finch-ui";
import { FluentEmoji, type FluentEmojiName } from "@/components/finch/fluent-emoji";
import { houseVars } from "@/components/tiles";
import { LoadingStatus } from "@/components/states";
import { slotHint, slotShare, slotTitle } from "@/lib/collect/hints";
import type { Slot } from "@/lib/collect/types";
import { useCollection } from "@/lib/collect/use-collection";
import { characters, getCharacter, houses } from "@/lib/data";
import { useT } from "@/lib/i18n/client";
import { LOCALE } from "@/lib/i18n/lang";
import { readQuizResult } from "@/lib/quiz-result";
import { cn } from "@/lib/utils";

const TOTAL = characters.length * SLOTS_PER_BOOK;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const bookHref = (type: string) => `/collectibles/${type.toLowerCase()}`;
/** Slots a book can hold today: the "coming soon" ones do not count towards a full book. */
const open = (list: Slot[]) => list.filter((s) => s.state !== "soon").length;

function Stat({ emoji, value, label }: { emoji: FluentEmojiName; value: string; label: string }) {
  return (
    <li className="flex items-center gap-3 rounded-tile bg-paper-soft p-3">
      <FluentEmoji name={emoji} size={36} outline={false} className="shrink-0" />
      <span className="grid min-w-0">
        <span className="text-title leading-tight font-bold text-ink">{value}</span>
        <span className="truncate text-caption text-ink-muted">{label}</span>
      </span>
    </li>
  );
}

/** The whole collection in numbers: the total with its bar, books started and filled, the newest gift. */
function Summary({ slots }: { slots: Map<string, Slot[]> }) {
  const { lang, tr } = useT();
  const lists = [...slots.values()];
  const total = lists.reduce((sum, list) => sum + countEarned(list), 0);
  const started = lists.filter((list) => countEarned(list) > 0).length;
  const full = lists.filter((list) => list.length > 0 && countEarned(list) === open(list)).length;
  const latest = latestEarned(lists.flat());
  const owner = latest ? getCharacter(latest.item.character_type) : undefined;
  return (
    <section
      aria-label={tr("ภาพรวม", "Overview")}
      className={cn(
        finchCard,
        "grid gap-5 p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:gap-8 md:p-7",
      )}
    >
      <div className="grid content-center gap-3">
        <span className="text-body font-bold text-ink-muted">{tr("เก็บได้แล้ว", "Collected")}</span>
        <p className="text-[44px] leading-none font-black text-ink">
          {total}
          <span className="text-title font-bold text-ink-muted">/{TOTAL}</span>
        </p>
        <div
          role="progressbar"
          aria-label={tr("ของสะสมทั้งหมด", "All gifts")}
          aria-valuemin={0}
          aria-valuemax={TOTAL}
          aria-valuenow={total}
          className="h-3 overflow-hidden rounded-full bg-paper-soft"
        >
          <span
            className="block h-full rounded-full bg-amber"
            style={{ width: `max(0.75rem, ${(total / TOTAL) * 100}%)` }}
          />
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-2.5">
        <Stat
          emoji="books"
          value={`${started}/${characters.length}`}
          label={tr("เล่มที่เริ่มเก็บ", "Books started")}
        />
        <Stat
          emoji="trophy"
          value={`${full}/${characters.length}`}
          label={tr("เล่มที่เก็บครบ", "Books filled")}
        />
        {latest && owner ? (
          <li className="col-span-2">
            <Link
              href={bookHref(owner.type)}
              style={houseVars(owner.house)}
              className={cn(
                "finch-press flex items-center gap-3 rounded-tile bg-(--band) p-3",
                focus,
              )}
            >
              <CollectIcon name={latest.item.icon} earned className="size-10 shrink-0" />
              <span className="grid min-w-0">
                <span className="text-caption text-ink-muted">
                  {tr("ได้ล่าสุด", "Newest")} ·{" "}
                  {new Date(latest.earnedAt!).toLocaleDateString(LOCALE[lang], {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
                <span className="truncate text-body font-bold text-ink">
                  {slotTitle(latest, lang)}{" "}
                  <span className="font-semibold text-ink-muted">
                    {tr("จาก", "from")} <span lang="en">{owner.name}</span>
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ) : null}
      </ul>
    </section>
  );
}

/** The three locked gifts closest to done across every book, each opening its book. */
function AlmostThere({ slots }: { slots: Map<string, Slot[]> }) {
  const { lang, tr } = useT();
  // Started goals first; with none started yet, the first steps of every book.
  const steps = nextSteps([...slots.values()].flat(), 3);
  if (steps.length === 0) return null;
  return (
    <section aria-labelledby="almost-there" className="grid gap-3">
      <h2 id="almost-there" className="px-1 text-lead font-bold text-ink">
        {steps.some((s) => s.current > 0)
          ? tr("ใกล้ได้แล้ว", "Almost there")
          : tr("เริ่มเก็บจากตรงนี้", "Start here")}
      </h2>
      <ul className="grid gap-3 md:grid-cols-3">
        {steps.map((slot) => {
          const owner = getCharacter(slot.item.character_type)!;
          return (
            <li key={slot.item.id} className="min-w-0">
              <Link
                href={bookHref(owner.type)}
                style={houseVars(owner.house)}
                className={cn(finchCard, "finch-press flex h-full items-center gap-3 p-3", focus)}
              >
                <span className="relative grid size-16 shrink-0 place-items-center rounded-tile bg-(--band)">
                  <CollectIcon name={slot.item.icon} earned={false} className="size-10" />
                  <FriendFace
                    type={owner.type}
                    className="absolute -right-1.5 -bottom-1.5 w-9 rounded-lg ring-2 ring-white"
                  />
                </span>
                <span className="grid min-w-0 flex-1 gap-1">
                  <span className="truncate text-body font-bold text-ink">
                    {slotTitle(slot, lang)}
                  </span>
                  <span className="line-clamp-2 text-caption text-ink-muted">
                    {slotHint(slot, owner.name, lang)}
                  </span>
                  {slot.target > 1 ? (
                    <span className="flex items-center gap-2">
                      <span aria-hidden="true" className={progressTrack}>
                        <span
                          className={progressFill}
                          style={{ width: `${slotShare(slot) * 100}%` }}
                        />
                      </span>
                      <span className="text-caption font-bold text-ink">
                        {Math.min(slot.current, slot.target)}/{slot.target}
                      </span>
                    </span>
                  ) : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * Every book, grouped by house: each card has the character, their name and how full the book is.
 * The visitor's own character wears a "you" tag and a filled book a check. Visitors see the books
 * without numbers.
 */
function Books({ slots, guest }: { slots: Map<string, Slot[]> | null; guest: boolean }) {
  const { tr } = useT();
  const [mine, setMine] = useState<string | null>(null);
  useEffect(() => setMine(readQuizResult()?.type ?? null), []);
  return (
    <div className="grid gap-8">
      {houses.map((house) => {
        const members = characters.filter((c) => c.house.id === house.id);
        const earned = slots
          ? members.reduce((sum, c) => sum + countEarned(slots.get(c.type) ?? []), 0)
          : 0;
        return (
          <section
            key={house.id}
            aria-labelledby={`house-${house.id}`}
            style={houseVars(house)}
            className="grid gap-3"
          >
            <div className="flex items-baseline justify-between gap-3 px-1">
              <h2 id={`house-${house.id}`} className="text-lead font-bold text-ink">
                {tr("บ้าน", "House")} <span lang="en">{house.name}</span>
              </h2>
              {guest ? null : (
                <span className="text-body-sm font-bold text-(--house-ink)">
                  {earned}/{members.length * SLOTS_PER_BOOK}
                </span>
              )}
            </div>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {members.map((c) => {
                const list = slots?.get(c.type) ?? [];
                const got = countEarned(list);
                const full = list.length > 0 && got === open(list);
                return (
                  <li key={c.type} className="min-w-0">
                    <Link
                      href={bookHref(c.type)}
                      className={cn(
                        finchCard,
                        "finch-press relative grid h-full justify-items-center gap-2 p-3 pb-4 text-center",
                        focus,
                      )}
                    >
                      <span className="pattern-tile grid aspect-square w-full place-items-center overflow-hidden rounded-tile">
                        <Chibi type={c.type} size={120} className="w-3/4" />
                      </span>
                      {mine === c.type ? (
                        <span className="absolute top-1.5 left-1.5 rounded-full bg-(--house) px-2.5 py-0.5 text-caption font-bold text-white">
                          {tr("ตัวคุณ", "You")}
                        </span>
                      ) : null}
                      {full ? (
                        <span
                          aria-label={tr("เก็บครบแล้ว", "Filled")}
                          className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-(--house) text-white"
                        >
                          <CheckIcon aria-hidden="true" weight="bold" className="size-4" />
                        </span>
                      ) : null}
                      <strong lang="en" className="text-body">
                        {c.name}
                      </strong>
                      {guest ? null : (
                        <span className="flex w-full items-center gap-2 px-1">
                          <span aria-hidden="true" className={progressTrack}>
                            <span
                              className={progressFill}
                              style={{ width: `${(got / SLOTS_PER_BOOK) * 100}%` }}
                            />
                          </span>
                          <span
                            className={cn(
                              "text-caption font-bold text-(--house-ink)",
                              !slots && "opacity-40",
                            )}
                          >
                            {got}/{SLOTS_PER_BOOK}
                          </span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/** Every book at a glance: the numbers, the gifts closest to done, then the books by house. */
export function CollectionOverview() {
  const { status, slots, refresh } = useCollection();

  if (status === "error") return <BookError onRetry={refresh} />;
  if (status === "guest") {
    // A visitor still sees every book (without counts) under the way in.
    return (
      <div className="grid grid-cols-1 gap-8">
        <SignInCard next="/collectibles" />
        <Books slots={null} guest />
      </div>
    );
  }
  if (status !== "ready") {
    return (
      <LoadingStatus className="grid grid-cols-1 gap-8">
        <div aria-hidden className={cn(finchCard, "h-48 animate-pulse")} />
        <Books slots={null} guest={false} />
      </LoadingStatus>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-10">
      <Summary slots={slots} />
      <AlmostThere slots={slots} />
      <Books slots={slots} guest={false} />
    </div>
  );
}
