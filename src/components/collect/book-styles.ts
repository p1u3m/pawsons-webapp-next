import { cn } from "@/lib/utils";
import type { SlotState } from "@/lib/collect/types";

/** Class strings of the collection book. Not a client file, so server pages may import them. */

/** The cream notebook page. The top padding leaves room for the binder rings. */
export const bookCard = "relative bg-cream pt-9";

/** The row of binder rings that hangs over the top edge of the book. */
export const bookRings = "absolute inset-x-8 -top-3 flex justify-between";
export const bookRing = "block h-7 w-3.5 rounded-full border-3 border-(--house-ink) bg-cream";

/** Three columns on phones, four from md (three rows of four, like a sticker sheet). */
export const bookGrid = "grid grid-cols-3 gap-2.5 md:grid-cols-4 md:gap-3.5";

/** A tile: the picture on top, its name underneath; the details live in the slot dialog. */
const tileBase =
  "relative grid aspect-[5/6] w-full grid-rows-[minmax(0,1fr)_auto] justify-items-center gap-1 rounded-tile px-1.5 pt-3 pb-2.5 text-center";

export const tileClass: Record<SlotState | "loading", string> = {
  earned: cn(tileBase, "bg-(--band) text-(--house-ink) ring-2 ring-(--house)/40 ring-inset"),
  locked: cn(tileBase, "bg-paper-soft text-ink-muted"),
  soon: cn(tileBase, "border-2 border-dashed border-line-strong text-ink-faint"),
  loading: cn(tileBase, "bg-paper-soft"),
};

export const tilePress =
  "finch-press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--house-ink)";

/** The icon in a tile: large enough that a silhouette reads as a shape. */
export const tileIcon = "size-11 self-center md:size-14";

/** The name under a tile's picture. */
export const tileName = "line-clamp-2 text-caption leading-tight font-bold";

/** A thin bar that counts a locked tile towards its goal. */
export const progressTrack = "block h-1.5 w-full overflow-hidden rounded-full bg-ink/10";
export const progressFill = "block h-full rounded-full bg-(--house)";

/** The n/12 counter beside the heading. */
export const counterPill =
  "inline-flex min-h-8 items-center rounded-full bg-(--house-ink) px-3 text-body-sm font-bold text-cream";

export const dialogClass =
  "m-auto w-[min(100%-32px,420px)] rounded-card bg-cream text-ink shadow-card backdrop:bg-ink/40";
