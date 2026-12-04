"use client";

import Link from "next/link";
import { ArrowRightIcon, CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { characterHref, FriendFace } from "@/components/character-ui";
import { Chibi, finchButton, finchCard } from "@/components/finch/finch-ui";
import { houseVars } from "@/components/tiles";
import { slotAction, slotHint, slotShare, slotTitle } from "@/lib/collect/hints";
import type { Slot } from "@/lib/collect/types";
import { useCollection } from "@/lib/collect/use-collection";
import { characters, getCharacter, type Character } from "@/lib/data";
import { usePagePath, useT } from "@/lib/i18n/client";
import { LOCALE } from "@/lib/i18n/lang";
import { cn } from "@/lib/utils";
import { BookError, CollectionBook, SignInCard, SLOTS_PER_BOOK, countEarned } from "./book";
import { progressFill, progressTrack } from "./book-styles";
import { CollectIcon } from "./collect-icon";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** The newest earned slot, or null. */
export function latestEarned(slots: Slot[]): Slot | null {
  let latest: Slot | null = null;
  for (const s of slots) {
    if (s.state !== "earned" || !s.earnedAt) continue;
    if (!latest || Date.parse(s.earnedAt) > Date.parse(latest.earnedAt!)) latest = s;
  }
  return latest;
}

/** Locked slots with a way to earn them, closest to done first. */
export function nextSteps(slots: Slot[], count = 3): Slot[] {
  return slots
    .filter((s) => slotAction(s) !== null)
    .sort((a, b) => slotShare(b) - slotShare(a) || a.item.slot - b.item.slot)
    .slice(0, count);
}

/**
 * The character the book belongs to: their picture on the house colour, their name and house,
 * then (for a member) how full the book is and the newest gift.
 */
function BookOwner({ character: c, slots }: { character: Character; slots: Slot[] | null }) {
  const { lang, tr } = useT();
  const earned = slots ? countEarned(slots) : 0;
  const latest = slots ? latestEarned(slots) : null;
  return (
    <section
      aria-label={tr(`เจ้าของสมุด ${c.name}`, `${c.name}, the book's owner`)}
      className={cn(
        finchCard,
        "grid gap-4 p-4 md:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] md:items-center md:gap-6 md:p-5",
      )}
    >
      <div className="flex items-center gap-4">
        <span className="pattern-tile grid size-24 shrink-0 place-items-center overflow-hidden rounded-tile">
          <Chibi type={c.type} size={96} priority className="w-[86%]" />
        </span>
        <div className="grid gap-1">
          <p className="flex items-center gap-2 text-title font-bold text-ink">
            <span lang="en">{c.name}</span>
            <span className="rounded-full bg-(--house) px-2 py-0.5 text-caption text-white">
              {c.type}
            </span>
          </p>
          <p className="text-body-sm text-ink-muted">
            {tr("บ้าน", "House")} <span lang="en">{c.house.name}</span>
          </p>
          <Link
            href={characterHref(c)}
            className={cn(
              "inline-flex min-h-9 w-fit items-center gap-1.5 rounded-full text-body-sm font-bold text-(--house-ink) hover:underline",
              focus,
            )}
          >
            {tr(`ไปหน้าของ ${c.name}`, `Visit ${c.name}`)}
            <ArrowRightIcon aria-hidden="true" weight="bold" className="size-4" />
          </Link>
        </div>
      </div>

      {slots ? (
        <div className="grid gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-body-sm font-bold text-ink-muted">
              {tr("เก็บแล้ว", "Collected")}
            </span>
            <span className="text-title font-bold text-(--house-ink)">
              {earned}
              <span className="text-body text-ink-muted">/{SLOTS_PER_BOOK}</span>
            </span>
          </div>
          <span aria-hidden="true" className={cn(progressTrack, "h-2.5")}>
            <span
              className={progressFill}
              style={{ width: `${(earned / SLOTS_PER_BOOK) * 100}%` }}
            />
          </span>
        </div>
      ) : null}
      {slots && latest ? (
        <p className="flex items-center gap-2.5 rounded-tile bg-(--band) p-2.5 text-body-sm">
          <CollectIcon name={latest.item.icon} earned className="size-9 shrink-0" />
          <span className="grid min-w-0">
            <span className="text-caption text-ink-muted">
              {tr("ได้ล่าสุด", "Newest")} ·{" "}
              {new Date(latest.earnedAt!).toLocaleDateString(LOCALE[lang], {
                day: "numeric",
                month: "short",
              })}
            </span>
            <span className="truncate font-bold text-ink">{slotTitle(latest, lang)}</span>
          </span>
        </p>
      ) : null}
    </section>
  );
}

/** Up to three locked gifts closest to done, each with how to get it and a button to go there. */
function NextSteps({ character: c, slots }: { character: Character; slots: Slot[] }) {
  const { lang, tr } = useT();
  const steps = nextSteps(slots);
  if (steps.length === 0) return null;
  return (
    <section aria-labelledby="next-steps" className="grid gap-3">
      <h2 id="next-steps" className="px-1 text-lead font-bold text-ink">
        {tr("เก็บต่อได้เลย", "Collect next")}
      </h2>
      <ul className="grid gap-2.5">
        {steps.map((slot) => {
          const action = slotAction(slot);
          return (
            <li key={slot.item.id} className={cn(finchCard, "flex items-center gap-3 p-3 pr-4")}>
              <span className="grid size-14 shrink-0 place-items-center rounded-tile bg-paper-soft">
                <CollectIcon name={slot.item.icon} earned={false} className="size-9" />
              </span>
              <span className="grid min-w-0 flex-1 gap-1">
                <span className="text-body font-bold text-ink">{slotTitle(slot, lang)}</span>
                <span className="text-body-sm text-ink-muted">{slotHint(slot, c.name, lang)}</span>
                {slot.target > 1 ? (
                  <span aria-hidden="true" className={cn(progressTrack, "max-w-48")}>
                    <span className={progressFill} style={{ width: `${slotShare(slot) * 100}%` }} />
                  </span>
                ) : null}
              </span>
              <Link
                href={action === "quiz" ? "/quiz" : characterHref(c)}
                className={cn(finchButton("accent"), "shrink-0 px-4")}
              >
                {action === "quiz" ? tr("ทำควิซ", "Quiz") : tr("ไปอ่าน", "Read")}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** The books before and after this one, in the order of the characters. */
function OtherBooks({ character: c }: { character: Character }) {
  const { tr } = useT();
  const i = characters.findIndex((f) => f.type === c.type);
  const prev = characters[(i - 1 + characters.length) % characters.length];
  const next = characters[(i + 1) % characters.length];
  const link = (f: Character, dir: "prev" | "next") => (
    <Link
      href={`/collectibles/${f.type.toLowerCase()}`}
      style={houseVars(f.house)}
      className={cn(
        finchCard,
        "finch-press flex min-h-16 items-center gap-2 p-2.5",
        dir === "next" && "flex-row-reverse text-right",
        focus,
      )}
    >
      {dir === "prev" ? (
        <CaretLeftIcon
          aria-hidden="true"
          weight="bold"
          className="size-5 shrink-0 text-ink-muted"
        />
      ) : (
        <CaretRightIcon
          aria-hidden="true"
          weight="bold"
          className="size-5 shrink-0 text-ink-muted"
        />
      )}
      <FriendFace type={f.type} className="w-11 shrink-0 rounded-lg" />
      <span className="grid min-w-0">
        <span className="text-caption text-ink-muted">
          {dir === "prev" ? tr("เล่มก่อนหน้า", "Previous book") : tr("เล่มถัดไป", "Next book")}
        </span>
        <span lang="en" className="truncate text-body font-bold text-ink">
          {f.name}
        </span>
      </span>
    </Link>
  );
  return (
    <nav aria-label={tr("สมุดเล่มอื่น", "Other books")} className="grid grid-cols-2 gap-3">
      {link(prev, "prev")}
      {link(next, "next")}
    </nav>
  );
}

/**
 * One character's book page for whoever is looking: the owner across the top, the book, what to
 * collect next, then the books either side. Visitors get the
 * sign-in card in place of the book.
 */
export function CharacterCollection({ type }: { type: string }) {
  const { status, slots, refresh } = useCollection();
  const pathname = usePagePath();
  const c = getCharacter(type);
  if (!c) return null;
  const own = status === "ready" ? (slots.get(c.type) ?? []) : null;

  let book: React.ReactNode;
  if (status === "guest") book = <SignInCard next={pathname} type={type} />;
  else if (status === "error") book = <BookError onRetry={refresh} />;
  else book = <CollectionBook type={type} slots={own ?? undefined} />;

  return (
    <div className="grid gap-8">
      <BookOwner character={c} slots={own} />
      {/* The rings hang over the top edge of the book. */}
      <div className="pt-3">{book}</div>
      {own ? <NextSteps character={c} slots={own} /> : null}
      <OtherBooks character={c} />
    </div>
  );
}
