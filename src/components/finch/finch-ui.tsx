import Image from "next/image";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { HOUSE_THEMES, type HouseId } from "./finch-shared";

/**
 * Pieces of the Finch-style lab. Colours come from the CSS variables the shell sets:
 * --finch-page (background), --finch-bar (strong colour), --finch-soft (card tint),
 * --finch-accent (the house accent).
 */

const ledge = "shadow-(--finch-ledge)";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** The column of a real page: narrow on phones, wider from md. */
export function FinchPage({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto grid w-full max-w-xl gap-4 px-4 pt-6 pb-16 md:max-w-4xl", className)}
      {...props}
    />
  );
}

export const finchCard = cn("rounded-(--finch-r-card) bg-(--finch-card) text-ink", ledge);

export function FinchCard({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn(finchCard, "p-5", className)} {...props} />;
}

/** A whole card that is a link; it sinks a little when pressed. */
export function FinchLinkCard({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link className={cn(finchCard, "finch-press block", focus, className)} {...props} />;
}

export function FinchTitle({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <header className="grid gap-1 px-1 pb-1">
      <h1 className="flex items-center gap-2.5 text-heading font-bold text-balance text-ink">
        {children}
      </h1>
      {hint ? <p className="text-body-sm text-ink/70">{hint}</p> : null}
    </header>
  );
}

export function FinchSectionTitle({
  children,
  action,
  id,
}: {
  children: ReactNode;
  action?: ReactNode;
  id?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-3 px-1 pt-3">
      <h2 id={id} className="text-lead font-bold text-balance text-ink">
        {children}
      </h2>
      {action}
    </div>
  );
}

/** The white pill button with a ledge, like Finch's "Buddy up". `tone="accent"` uses the house colour. */
export function finchButton(tone: "white" | "accent" = "white") {
  return cn(
    "finch-press inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-body font-bold",
    tone === "white"
      ? "bg-white text-ink shadow-(--finch-ledge-sm)"
      : "bg-(--finch-bar) text-white shadow-(--finch-ledge-color)",
    focus,
  );
}

export function FinchChip({
  active,
  className,
  ...props
}: ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "finch-press min-h-11 shrink-0 rounded-full px-4 text-body-sm font-bold whitespace-nowrap",
        active
          ? "bg-(--finch-bar) text-white shadow-(--finch-ledge-color)"
          : "bg-white/80 text-ink shadow-(--finch-ledge-sm)",
        focus,
        className,
      )}
      {...props}
    />
  );
}

/** A small pill in the house accent (type codes, tags). */
export function HousePill({ house, children }: { house: HouseId; children: ReactNode }) {
  return (
    <span
      style={{ backgroundColor: HOUSE_THEMES[house].bar }}
      className="inline-flex min-h-7 items-center rounded-full px-3 text-caption font-bold text-white"
    >
      {children}
    </span>
  );
}

/** The animated chibi of a character, on its own. */
export function Chibi({
  type,
  size,
  className,
  priority,
}: {
  type: string;
  size: number;
  className?: string;
  /** Above the fold: load at once instead of when it scrolls near. */
  priority?: boolean;
}) {
  return (
    <Image
      src={`/characters/reference/chibis/${type}.webp`}
      width={size}
      height={size}
      alt=""
      unoptimized
      loading={priority ? "eager" : "lazy"}
      className={cn("object-contain", className)}
    />
  );
}

/** Small honest note on pages that show sample data. */
export function SampleNote() {
  return <p className="px-1 text-caption text-ink/60">ข้อมูลในหน้านี้เป็นตัวอย่างสำหรับออกแบบ</p>;
}
