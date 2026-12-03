import Image from "next/image";
import Link from "next/link";
import { houseVars } from "@/components/tiles";
import type { Character } from "@/lib/data";
import { T } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

export const characterHref = (c: { type: string }) => `/characters/${c.type.toLowerCase()}`;

/** Character card: the friend on a flat house tint, name, type and a one-line tagline. */
export function CharacterTile({ character: c }: { character: Character }) {
  return (
    <Link
      href={characterHref(c)}
      style={houseVars(c.house)}
      className="group flex min-w-0 flex-col rounded-card-sm bg-cream p-1.5 text-ink press-card [--depth:3px] md:p-2.5"
    >
      <span className="relative block aspect-square overflow-hidden rounded-tile bg-(--band)">
        <Image
          src={c.image}
          alt=""
          fill
          sizes="(max-width: 767px) 45vw, 240px"
          className="object-contain p-[10%] group-hover:-translate-y-1"
        />
      </span>
      <span className="grid gap-1 px-1.5 pt-2.5 pb-1.5 md:px-2 md:pt-3.5 md:pb-2">
        <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-body font-bold md:text-lead">
          <span lang="en">{c.name}</span>
          <span className="shrink-0 rounded-full bg-(--band) px-2 py-0.5 text-caption font-bold text-(--house-ink)">
            {c.type}
          </span>
        </span>
        <span className="line-clamp-2 text-body-sm text-ink-muted">
          <T th={c.tagline} en={c.taglineEn} />
        </span>
      </span>
    </Link>
  );
}

/** Small square portrait of a friend (the cropped face). */
export function FriendFace({ type, className }: { type: string; className?: string }) {
  return (
    <Image
      src={`/characters/faces/${type}.png`}
      alt=""
      width={162}
      height={124}
      sizes="76px"
      className={cn("h-auto w-full rounded-tile", className)}
    />
  );
}

/** Row of keyword pills; the words are English. */
export function Keywords({
  words,
  label,
  className,
  onTint = false,
}: {
  words: readonly string[];
  label: string;
  className?: string;
  /** On a house-coloured tile: cream chips. Otherwise (a cream tile) chips take the house tint. */
  onTint?: boolean;
}) {
  return (
    <ul aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {words.map((word) => (
        <li
          key={word}
          lang="en"
          className={cn(
            "rounded-full px-3.5 py-1 text-body-sm font-medium text-(--house-ink)",
            onTint ? "bg-cream" : "bg-(--band)",
          )}
        >
          {word}
        </li>
      ))}
    </ul>
  );
}
