import { FluentEmoji, type FluentEmojiName } from "@/components/finch/fluent-emoji";
import { cn } from "@/lib/utils";

/** The icon names stored on collectibles (collectibles.icon) and the Fluent Emoji drawn for each. */
const emoji: Record<string, FluentEmojiName> = {
  sparkle: "sparkles",
  "book-open": "open_book",
  books: "books",
  "book-bookmark": "bookmark",
  trophy: "trophy",
  quotes: "speech_balloon",
  "calendar-check": "tear-off_calendar",
  "calendar-star": "spiral_calendar",
  gift: "wrapped_gift",
  star: "star",
  heart: "heart_suit",
  flower: "blossom",
};

/**
 * A collectible's icon: the full-colour emoji with a white sticker edge when earned, and the same
 * shape as a flat silhouette otherwise (so a locked slot still hints at what it holds).
 */
export function CollectIcon({
  name,
  earned,
  className,
}: {
  name: string;
  earned: boolean;
  className?: string;
}) {
  return (
    <FluentEmoji
      name={emoji[name] ?? "star"}
      size={64}
      outline={earned}
      className={cn(!earned && "opacity-25 brightness-0", className)}
    />
  );
}
