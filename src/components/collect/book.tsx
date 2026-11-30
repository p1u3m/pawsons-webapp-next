"use client";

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
  tileText,
} from "./book-styles";

export const SLOTS_PER_BOOK = 12;

const stateLabel: Record<SlotState, string> = {
  earned: "ได้แล้ว",
  locked: "ยังไม่ได้",
  soon: "เร็ว ๆ นี้",
};

/** Rules that are earned by reading, so the details can point to the character's posts. */
const READ_RULES = new Set(["read_count", "read_quote", "read_all", "visit_days"]);

export const countEarned = (slots: Slot[]) => slots.filter((s) => s.state === "earned").length;

/**
 * One character's notebook: binder rings on top, the heading and n/12, then a 3-column grid.
 * Without `slots` it is the loading page: the same grid in quiet silhouettes, nothing to press.
 * `limit={3}` shows the first row only (the strip on a character page).
 */
export function CollectionBook({
  type,
  slots,
  limit,
  headingLevel = 2,
}: {
  type: string;
  slots?: Slot[];
  limit?: number;
  headingLevel?: 2 | 3;
}) {
  const character = getCharacter(type);
  const headingId = useId();
  const [open, setOpen] = useState<Slot | null>(null);
  if (!character) return null;
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const shown = (slots ?? []).slice(0, limit ?? SLOTS_PER_BOOK);
  const placeholders = slots ? 0 : (limit ?? SLOTS_PER_BOOK);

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
        <Heading id={headingId} className="text-title font-bold text-ink">
          สมุดของ <span lang="en">{character.name}</span>
        </Heading>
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

/** A square in the book. Earned: house tint and colour. Locked: a silhouette and how to earn it. */
export function SlotTile({ slot, onOpen }: { slot: Slot; onOpen: () => void }) {
  const title = slotTitle(slot);
  const character = getCharacter(slot.item.character_type);
  const hint = slotHint(slot, character?.name ?? "");
  const share = slot.target > 1 ? Math.min(slot.current / slot.target, 1) : 0;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${title} ${stateLabel[slot.state]}`}
      aria-haspopup="dialog"
      className={cn(tileClass[slot.state], tilePress)}
    >
      {slot.state === "soon" ? (
        <>
          <LockIcon aria-hidden="true" weight="bold" className="size-8 md:size-10" />
          <span className={tileText}>{stateLabel.soon}</span>
        </>
      ) : (
        <>
          <CollectIcon
            name={slot.item.icon}
            earned={slot.state === "earned"}
            className={tileIcon}
          />
          <span className={cn(tileText, slot.state === "earned" && "font-bold")}>
            {slot.state === "earned" ? title : hint}
          </span>
        </>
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
  const title = slotTitle(slot);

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
          aria-label="ปิด"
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
        <span className="text-caption font-bold text-ink-muted">{stateLabel[slot.state]}</span>
        <h2 id={titleId} className="text-title font-bold">
          {title}
        </h2>
        {slot.item.description ? (
          <p className="text-body text-ink-soft">{slot.item.description}</p>
        ) : null}
        {slot.state !== "soon" ? (
          <p className="text-body-sm text-ink-muted">{slotHint(slot, name)}</p>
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
            ไปอ่านเรื่องของ <span lang="en">{name}</span>
            <ArrowRightIcon aria-hidden="true" weight="bold" className="size-4" />
          </Link>
        ) : null}
      </div>
    </dialog>
  );
}

/** What a visitor sees in place of a book: one line on what collecting is, and a way in. */
export function SignInCard({ next, type = "INFP" }: { next: string; type?: string }) {
  return (
    <FinchCard className="grid justify-items-center gap-3 text-center">
      <Chibi type={type.toUpperCase()} size={120} />
      <h2 className="text-lead font-bold">เข้าสู่ระบบเพื่อเริ่มสะสม</h2>
      <p className="max-w-[36ch] text-body-sm text-ink/70">
        อ่านเรื่องและทำควิซเพื่อเก็บของสะสมของเพื่อนทั้ง 16 ตัว ครบ 12 ชิ้นต่อเล่ม
      </p>
      <a href={`/auth/google?next=${encodeURIComponent(next)}`} className={finchButton("accent")}>
        เข้าสู่ระบบ
      </a>
    </FinchCard>
  );
}

/** Shown when the collection could not be read. */
export function BookError({ onRetry }: { onRetry: () => void }) {
  return (
    <FinchCard className="grid justify-items-center gap-3 text-center">
      <h2 className="text-lead font-bold">เปิดสมุดไม่ได้ตอนนี้</h2>
      <p className="text-body-sm text-ink/70">ลองใหม่อีกครั้งในอีกสักครู่</p>
      <button type="button" onClick={onRetry} className={finchButton("white")}>
        ลองอีกครั้ง
      </button>
    </FinchCard>
  );
}
