import {
  BookBookmarkIcon,
  BookOpenIcon,
  BooksIcon,
  CalendarCheckIcon,
  CalendarStarIcon,
  FlowerIcon,
  GiftIcon,
  HeartIcon,
  QuotesIcon,
  SparkleIcon,
  StarIcon,
  TrophyIcon,
  type Icon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const icons: Record<string, Icon> = {
  sparkle: SparkleIcon,
  "book-open": BookOpenIcon,
  books: BooksIcon,
  "book-bookmark": BookBookmarkIcon,
  trophy: TrophyIcon,
  quotes: QuotesIcon,
  "calendar-check": CalendarCheckIcon,
  "calendar-star": CalendarStarIcon,
  gift: GiftIcon,
  star: StarIcon,
  heart: HeartIcon,
  flower: FlowerIcon,
};

/** A collectible's icon: duotone in the house colour when earned, a faint silhouette otherwise. */
export function CollectIcon({
  name,
  earned,
  className,
}: {
  name: string;
  earned: boolean;
  className?: string;
}) {
  const Glyph = icons[name] ?? StarIcon;
  return (
    <Glyph
      aria-hidden
      weight={earned ? "duotone" : "fill"}
      className={cn(earned ? "text-(--house-ink)" : "text-ink-faint", className)}
    />
  );
}
