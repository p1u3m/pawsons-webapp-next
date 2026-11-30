import { cn } from "@/lib/utils";
import type { SlotState } from "@/lib/collect/types";

/** Class strings of the collection book. Not a client file, so server pages may import them. */

/** The cream notebook page. The top padding leaves room for the binder rings. */
export const bookCard = "relative bg-cream pt-9";

/** The row of binder rings that hangs over the top edge of the book. */
export const bookRings = "absolute inset-x-8 -top-3 flex justify-between";
export const bookRing = "block h-7 w-3.5 rounded-full border-3 border-(--house-ink) bg-cream";

/** Three columns on phones, the same three a little wider on desktop. */
export const bookGrid = "grid grid-cols-3 gap-2.5 md:gap-4";

/** Near-square: a phone tile grows a little taller so a three-line hint is never cut. */
const tileBase =
  "grid h-full min-h-28 w-full content-center justify-items-center gap-1 rounded-tile p-1.5 text-center md:aspect-square md:min-h-0 md:gap-1.5 md:p-2";

export const tileClass: Record<SlotState | "loading", string> = {
  earned: cn(tileBase, "bg-(--band) text-(--house-ink)"),
  locked: cn(tileBase, "bg-paper-soft text-ink-muted"),
  soon: cn(tileBase, "border-2 border-dashed border-line-strong text-ink-faint"),
  loading: cn(tileBase, "bg-paper-soft"),
};

export const tilePress =
  "finch-press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--house-ink)";

/** The icon in a tile: large enough that a silhouette reads as a shape. */
export const tileIcon = "size-9 md:size-14";

/** Three lines at most, so the count at the end of a hint stays readable. */
export const tileText = "line-clamp-3 text-caption leading-tight md:text-body-sm";

export const progressTrack = "mt-0.5 block h-1 w-3/4 overflow-hidden rounded-full bg-ink/10";
export const progressFill = "block h-full rounded-full bg-(--house-ink)";

/** The n/12 counter beside the heading. */
export const counterPill =
  "inline-flex min-h-8 items-center rounded-full bg-(--house-ink) px-3 text-body-sm font-bold text-cream";

export const dialogClass =
  "m-auto w-[min(100%-32px,420px)] rounded-card bg-cream p-6 text-ink shadow-card backdrop:bg-ink/40";
