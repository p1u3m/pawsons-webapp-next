import {
  bookCard,
  bookGrid,
  bookRing,
  bookRings,
  tileClass,
  tileIcon,
} from "@/components/collect/book-styles";
import { CollectIcon } from "@/components/collect/collect-icon";
import { finchCard } from "@/components/finch/finch-ui";
import { houseVars } from "@/components/tiles";
import { houses } from "@/lib/data";
import { cn } from "@/lib/utils";

/** Every icon name a collectible can carry (collectibles.icon). */
const ICONS = [
  "sparkle",
  "book-open",
  "books",
  "book-bookmark",
  "trophy",
  "quotes",
  "calendar-check",
  "calendar-star",
  "gift",
  "star",
  "heart",
  "flower",
];

/** One book; `soon` turns the last slot into one that is not open yet. */
function Book({ title, earned, soon }: { title: string; earned: boolean; soon?: boolean }) {
  return (
    <div className={cn(finchCard, bookCard, "mt-3 px-4 pb-5")} style={houseVars(houses[0])}>
      <div aria-hidden className={bookRings}>
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className={bookRing} />
        ))}
      </div>
      <p className="px-1 pb-3 text-lead font-bold text-ink">{title}</p>
      <div className={bookGrid}>
        {ICONS.map((name, i) =>
          soon && i === ICONS.length - 1 ? (
            <span key={name} className={tileClass.soon}>
              <span className="text-caption font-bold">เร็ว ๆ นี้</span>
            </span>
          ) : (
            <span key={name} className={earned ? tileClass.earned : tileClass.locked}>
              <CollectIcon name={name} earned={earned} className={tileIcon} />
            </span>
          ),
        )}
      </div>
    </div>
  );
}

/** The collection book with all 12 icons, earned and locked; the locked book ends with a slot that is coming soon. */
export function BookDemo() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Book title="ได้แล้ว 12 / 12" earned />
      <Book title="ยังไม่ได้ 0 / 12" earned={false} soon />
    </div>
  );
}
