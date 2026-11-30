"use client";

import { usePathname } from "next/navigation";
import { useCollection } from "@/lib/collect/use-collection";
import { BookError, CollectionBook, SignInCard } from "./book";

/**
 * One character's book for whoever is looking: the sign-in card for visitors, silhouettes while
 * it loads, then the member's slots. `limit={3}` is the strip on a character page.
 */
export function CharacterCollection({
  type,
  limit,
  headingLevel,
}: {
  type: string;
  limit?: number;
  headingLevel?: 2 | 3;
}) {
  const { status, slots, refresh } = useCollection();
  const pathname = usePathname();

  if (status === "guest") return <SignInCard next={pathname} type={type} />;
  if (status === "error") return <BookError onRetry={refresh} />;
  return (
    <CollectionBook
      type={type}
      slots={status === "ready" ? (slots.get(type.toUpperCase()) ?? []) : undefined}
      limit={limit}
      headingLevel={headingLevel}
    />
  );
}
