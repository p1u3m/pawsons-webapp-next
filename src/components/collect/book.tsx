"use client";

import { useT } from "@/lib/i18n/client";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, LockIcon, XIcon } from "@phosphor-icons/react";
import { Chibi, FinchCard, finchButton } from "@/components/finch/finch-ui";
import { characterHref } from "@/components/character-ui";
import { getCharacter } from "@/lib/data";
import { slotHint, slotTitle } from "@/lib/collect/hints";
import type { Slot, SlotState } from "@/lib/collect/types";
import { cn } from "@/lib/utils";
import { CollectIcon } from "./collect-icon";
import {
  bookCard,
  bookGrid,
  bookRing,
  bookRings,
  counterPill,
  dialogClass,
  progressFill,
  progressTrack,
  tileClass,
  tileIcon,
  tilePress,
} from "./book-styles";

export const SLOTS_PER_BOOK = 12;

const stateLabel: Record<SlotState, { th: string; en: string }> = {
  earned: { th: "ได้แล้ว", en: "Earned" },
  locked: { th: "ยังไม่ได้", en: "Not yet" },
  soon: { th: "เร็ว ๆ นี้", en: "Coming soon" },
};

/** Rules that are earned by reading, so the details can point to the character's posts. */
const READ_RULES = new Set(["read_count", "read_quote", "read_all", "visit_days"]);

export const countEarned = (slots: Slot[]) => slots.filter((s) => s.state === "earned").length;

/**
 * One character's notebook: binder rings on top, the heading and n/12, then a 3-column grid.
 * Without `slots` it is the loading page: the same grid in quiet silhouettes, nothing to press.
 */
export function CollectionBook({ type, slots }: { type: string; slots?: Slot[] }) {
  const character = getCharacter(type);
  const headingId = useId();
  const [open, setOpen] = useState<Slot | null>(null);
  const { tr } = useT();
  if (!character) return null;
  const shown = slots ?? [];
  const placeholders = slots ? 0 : SLOTS_PER_BOOK;

  return (
    <FinchCard
      aria-labelledby={headingId}
      aria-busy={slots ? undefined : true}
      className={bookCard}
    >
      <span aria-hidden="true" className={bookRings}>
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className={bookRing} />
        ))}
      </span>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id={headingId} className="text-title font-bold text-ink">
          {tr("สมุดของ", "")} <span lang="en">{character.name}</span>
          {tr("", "'s book")}
        </h2>
        <span className={counterPill}>
          {slots ? countEarned(slots) : 0}/{SLOTS_PER_BOOK}
        </span>
      </div>
      <ul className={bookGrid}>
        {shown.map((slot) => (
          <li key={slot.item.id}>
            <SlotTile slot={slot} onOpen={() => setOpen(slot)} />
          </li>
        ))}
        {Array.from({ length: placeholders }, (_, i) => (
          <li key={i} aria-hidden="true" className={tileClass.loading}>
            <CollectIcon name="star" earned={false} className={cn(tileIcon, "opacity-40")} />
          </li>
        ))}
      </ul>
      {open ? <SlotDialog slot={open} name={character.name} onClose={() => setOpen(null)} /> : null}
    </FinchCard>
  );
}

/** A square in the book. Earned: house tint and colour. Locked: a silhouette. Soon: a lock. */
export function SlotTile({ slot, onOpen }: { slot: Slot; onOpen: () => void }) {
  const { lang } = useT();
  const title = slotTitle(slot, lang);
  const share = slot.target > 1 ? Math.min(slot.current / slot.target, 1) : 0;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${title} ${stateLabel[slot.state][lang]}`}
      aria-haspopup="dialog"
      className={cn(tileClass[slot.state], tilePress)}
    >
      {/* Picture only: the name and how to earn it are in the dialog. */}
      {slot.state === "soon" ? (
        <LockIcon aria-hidden="true" weight="bold" className="size-8 md:size-11" />
      ) : (
        <CollectIcon name={slot.item.icon} earned={slot.state === "earned"} className={tileIcon} />
      )}
      {slot.state === "locked" && slot.target > 1 ? (
        <span aria-hidden="true" className={progressTrack}>
          <span className={progressFill} style={{ width: `${share * 100}%` }} />
        </span>
      ) : null}
    </button>
  );
}

/** The details of one slot, in a native modal dialog (Escape and the close button shut it). */
export function SlotDialog({
  slot,
  name,
  onClose,
}: {
  slot: Slot;
  name: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { lang, tr } = useT();
  const title = slotTitle(slot, lang);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const showLink = slot.state === "locked" && READ_RULES.has(slot.item.rule);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      className={dialogClass}
    >
      <div className="grid justify-items-center gap-3 p-6 text-center">
        <button
          type="button"
          aria-label={tr("ปิด", "Close")}
          onClick={() => ref.current?.close()}
          className={cn("justify-self-end rounded-full p-2 text-ink", tilePress)}
        >
          <XIcon aria-hidden="true" weight="bold" className="size-5" />
        </button>
        <span className={cn(tileClass[slot.state], "aspect-square w-28 md:min-h-0")}>
          {slot.state === "soon" ? (
            <LockIcon aria-hidden="true" weight="bold" className="size-12" />
          ) : (
            <CollectIcon
              name={slot.item.icon}
              earned={slot.state === "earned"}
              className="size-16"
            />
          )}
        </span>
        <span className="text-caption font-bold text-ink-muted">
          {stateLabel[slot.state][lang]}
        </span>
        <h2 id={titleId} className="text-title font-bold">
          {title}
        </h2>
        {slot.item.description ? (
          <p className="text-body text-ink-soft">{slot.item.description}</p>
        ) : null}
        {slot.state !== "soon" ? (
          <p className="text-body-sm text-ink-muted">{slotHint(slot, name, lang)}</p>
        ) : null}
        {slot.state === "locked" && slot.target > 1 ? (
          <p className="text-body-sm font-bold text-ink">
            {Math.min(slot.current, slot.target)}/{slot.target}
          </p>
        ) : null}
        {showLink ? (
          <Link
            href={characterHref({ type: slot.item.character_type })}
            className={cn(finchButton("accent"), "mt-1")}
          >
            {tr("ไปอ่านเรื่องของ", "Read stories about")} <span lang="en">{name}</span>
            <ArrowRightIcon aria-hidden="true" weight="bold" className="size-4" />
          </Link>
        ) : null}
      </div>
    </dialog>
  );
}

/** What a visitor sees in place of a book: one line on what collecting is, and a way in. */
export function SignInCard({ next, type = "INFP" }: { next: string; type?: string }) {
  const { tr } = useT();
  return (
    <FinchCard className="grid justify-items-center gap-3 text-center">
      <Chibi type={type.toUpperCase()} size={120} />
      <h2 className="text-lead font-bold">
        {tr("เข้าสู่ระบบเพื่อเริ่มสะสม", "Sign in to start collecting")}
      </h2>
      <p className="max-w-[36ch] text-body-sm text-ink/70">
        {tr(
          "อ่านเรื่องและทำควิซเพื่อเก็บของสะสมของเพื่อนทั้ง 16 ตัว ครบ 12 ชิ้นต่อเล่ม",
          "Read stories and take the quiz to collect gifts from all 16 friends, 12 in each book.",
        )}
      </p>
      <a href={`/auth/google?next=${encodeURIComponent(next)}`} className={finchButton("accent")}>
        {tr("เข้าสู่ระบบ", "Sign in")}
      </a>
    </FinchCard>
  );
}

/** Shown when the collection could not be read. */
export function BookError({ onRetry }: { onRetry: () => void }) {
  const { tr } = useT();
  return (
    <FinchCard className="grid justify-items-center gap-3 text-center">
      <h2 className="text-lead font-bold">
        {tr("เปิดสมุดไม่ได้ตอนนี้", "The book cannot open right now")}
      </h2>
      <p className="text-body-sm text-ink/70">
        {tr("ลองใหม่อีกครั้งในอีกสักครู่", "Please try again in a moment.")}
      </p>
      <button type="button" onClick={onRetry} className={finchButton("white")}>
        {tr("ลองอีกครั้ง", "Try again")}
      </button>
    </FinchCard>
  );
}
