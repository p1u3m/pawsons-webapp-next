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

/** A square with the picture only; the words live in the slot dialog. */
const tileBase =
  "relative grid aspect-square w-full place-items-center rounded-tile p-2 text-center";

export const tileClass: Record<SlotState | "loading", string> = {
  earned: cn(tileBase, "bg-(--band) text-(--house-ink)"),
  locked: cn(tileBase, "bg-paper-soft text-ink-muted"),
  soon: cn(tileBase, "border-2 border-dashed border-line-strong text-ink-faint"),
  loading: cn(tileBase, "bg-paper-soft"),
};

export const tilePress =
  "finch-press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--house-ink)";

/** The icon in a tile: large enough that a silhouette reads as a shape. */
export const tileIcon = "size-12 md:size-16";

/** A thin bar along the bottom of a locked tile that counts towards its goal. */
export const progressTrack =
  "absolute inset-x-3 bottom-2.5 block h-1 overflow-hidden rounded-full bg-ink/10 md:inset-x-5 md:bottom-4";
export const progressFill = "block h-full rounded-full bg-(--house-ink)";

/** The n/12 counter beside the heading. */
export const counterPill =
  "inline-flex min-h-8 items-center rounded-full bg-(--house-ink) px-3 text-body-sm font-bold text-cream";

export const dialogClass =
  "m-auto w-[min(100%-32px,420px)] rounded-card bg-cream text-ink shadow-card backdrop:bg-ink/40";
