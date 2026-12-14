import Image from "next/image";
import { cn } from "@/lib/utils";
import "./finch.css";

/** Fluent Emoji (Flat) by Microsoft, MIT. Files live in public/emoji/fluent/ with the licence. */
export const FLUENT_EMOJI = [
  "house",
  "paw_prints",
  "school",
  "open_book",
  "wrapped_gift",
  "bust_in_silhouette",
  "crystal_ball",
  "receipt",
  "envelope",
  "speech_balloon",
  "sun",
  "deciduous_tree",
  "blossom",
  "mushroom",
  "seedling",
  "star",
  "heart_suit",
  "newspaper",
  "teddy_bear",
  "thought_balloon",
  "memo",
  "shopping_cart",
  "megaphone",
  "package",
  "gear",
  "information",
  "scroll",
  "locked",
  "sparkles",
  "books",
  "bookmark",
  "trophy",
  "spiral_calendar",
  "tear-off_calendar",
  "world_map",
  "two_hearts",
] as const;

export type FluentEmojiName = (typeof FLUENT_EMOJI)[number];

export function FluentEmoji({
  name,
  size = 32,
  className,
  outline = true,
}: {
  name: FluentEmojiName;
  size?: number;
  className?: string;
  /** The white sticker stroke around the picture. */
  outline?: boolean;
}) {
  return (
    <Image
      src={`/emoji/fluent/${name}.svg`}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      unoptimized
      loading="eager"
      draggable={false}
      className={cn(outline && "finch-outline", className)}
    />
  );
}

const STROKE = 1.5;
const STEPS = 24;

/**
 * The filter behind `.finch-outline`: the shape is grown by STROKE px in a full circle (24 offset
 * copies), filled white and put under the picture. Render once per page.
 */
export function FinchStrokeDefs() {
  const offsets = Array.from({ length: STEPS }, (_, i) => {
    const a = (i / STEPS) * Math.PI * 2;
    return { dx: +(Math.cos(a) * STROKE).toFixed(2), dy: +(Math.sin(a) * STROKE).toFixed(2) };
  });
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
      <filter id="finch-stroke" x="-25%" y="-25%" width="150%" height="150%">
        {offsets.map((o, i) => (
          <feOffset key={i} in="SourceAlpha" dx={o.dx} dy={o.dy} result={`o${i}`} />
        ))}
        <feMerge result="grown">
          {offsets.map((_, i) => (
            <feMergeNode key={i} in={`o${i}`} />
          ))}
        </feMerge>
        <feFlood floodColor="#fff" result="white" />
        <feComposite in="white" in2="grown" operator="in" result="stroke" />
        <feMerge>
          <feMergeNode in="stroke" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </svg>
  );
}
