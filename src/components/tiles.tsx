import Link from "next/link";
import type { ComponentProps, CSSProperties } from "react";
import type { House } from "@/lib/data";
import { cn } from "@/lib/utils";

/** The flat tint class of each house (the same colours as `color` in data.ts). */
export const houseTint = {
  lavender: "bg-lavender",
  clover: "bg-clover",
  "forget-me-not": "bg-forget",
  dandelion: "bg-dandelion",
} as const satisfies Record<House["id"], string>;

/** Colour, pattern and accents of one house, as CSS variables for HouseTile and PatternTile. */
export function houseVars(house: House) {
  return {
    "--band": house.color,
    "--pattern": `url("/patterns/house-${house.id}.svg")`,
    "--house": house.badgeColor,
    "--house-ink": house.ink,
  } as CSSProperties;
}

/**
 * One house on a flat tinted tile (houseVars sets --band). It is a page
 * column of its own, so do not wrap it in `wrap`. Space tiles with `mt-4`.
 */
export function HouseTile({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn("wrap rounded-card bg-(--band) p-5 md:p-9", className)}
      {...props}
    />
  );
}

/** A tile with the house pattern. Needs style={houseVars(house)}. One per screen. */
export function PatternTile({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("pattern-tile rounded-card", className)}
      {...props}
    />
  );
}

/** The cream text tile on a ledge (heading, a line of copy, one action). */
export function TextTile({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "grid content-center justify-items-start gap-4 rounded-card bg-cream p-6 shadow-ledge md:p-12",
        className,
      )}
      {...props}
    />
  );
}

/** A destination tile: flat tint (bg-lavender, bg-clover...), rises on hover like every card. */
export function LinkTile({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "group flex flex-col items-center gap-3 rounded-card-sm px-4 pt-[22px] pb-5 text-center text-ink press-card [--depth:3px]",
        className,
      )}
      {...props}
    />
  );
}
