"use client";

import { BookError, SignInCard, SLOTS_PER_BOOK, countEarned } from "@/components/collect/book";
import { counterPill } from "@/components/collect/book-styles";
import { Chibi, FinchCard, FinchLinkCard } from "@/components/finch/finch-ui";
import { houseVars } from "@/components/tiles";
import { LoadingStatus } from "@/components/states";
import { useCollection } from "@/lib/collect/use-collection";
import { characters } from "@/lib/data";
import { cn } from "@/lib/utils";

const TOTAL = characters.length * SLOTS_PER_BOOK;

/** Every book at a glance: the total, then one card per character with its own n/12. */
export function CollectionOverview() {
  const { status, slots, refresh } = useCollection();

  if (status === "error") return <BookError onRetry={refresh} />;

  const ready = status === "ready";
  // A visitor still sees every book (without counts) under the way in, so the page does not swap out.
  const guest = status === "guest";
  const total = ready ? [...slots.values()].reduce((sum, list) => sum + countEarned(list), 0) : 0;

  const grid = (
    <ul className="grid grid-cols-2 gap-3 xs:grid-cols-3 md:grid-cols-4 md:gap-4">
      {characters.map((c) => {
        const earned = ready ? countEarned(slots.get(c.type) ?? []) : 0;
        return (
          <li key={c.type} style={houseVars(c.house)}>
            <FinchLinkCard
              href={`/collectibles/${c.type.toLowerCase()}`}
              className="grid justify-items-center gap-2 p-4 text-center"
            >
              <span className="grid aspect-square w-4/5 place-items-center rounded-tile bg-(--band)">
                <Chibi type={c.type} size={96} className="w-4/5" />
              </span>
              <strong lang="en" className="text-lead">
                {c.name}
              </strong>
              {guest ? null : (
                <span className={cn(counterPill, !ready && "opacity-40")}>
                  {earned}/{SLOTS_PER_BOOK}
                </span>
              )}
            </FinchLinkCard>
          </li>
        );
      })}
    </ul>
  );

  if (guest) {
    return (
      <>
        <SignInCard next="/collectibles" />
        {grid}
      </>
    );
  }

  return (
    <>
      <FinchCard className="flex items-center justify-between gap-4">
        <span className="text-lead font-bold">เก็บได้แล้ว</span>
        <span className="text-title font-bold">
          {total}/{TOTAL}
        </span>
      </FinchCard>
      {ready ? grid : <LoadingStatus>{grid}</LoadingStatus>}
    </>
  );
}
