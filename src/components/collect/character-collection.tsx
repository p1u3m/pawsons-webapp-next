"use client";

import { usePagePath } from "@/lib/i18n/client";
import { useCollection } from "@/lib/collect/use-collection";
import { BookError, CollectionBook, SignInCard } from "./book";

/**
 * One character's book for whoever is looking: the sign-in card for visitors, silhouettes while
 * it loads, then the member's slots.
 */
export function CharacterCollection({ type }: { type: string }) {
  const { status, slots, refresh } = useCollection();
  const pathname = usePagePath();

  if (status === "guest") return <SignInCard next={pathname} type={type} />;
  if (status === "error") return <BookError onRetry={refresh} />;
  return (
    <CollectionBook
      type={type}
      slots={status === "ready" ? (slots.get(type.toUpperCase()) ?? []) : undefined}
    />
  );
}
