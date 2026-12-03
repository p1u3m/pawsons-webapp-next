import { useEffect, useRef, useState } from "react";
import { PAGE_SIZE, visibleCount } from "./paging";

/**
 * Shows a long list a page at a time. `resetKey` names the current filter: when it changes the list
 * goes back to the first page. After "more", keyboard focus moves to the first new item's link.
 */
export function usePaged<T, E extends HTMLElement = HTMLUListElement>(
  items: T[],
  resetKey: string,
  /** Items shown on top of the first page (see `visibleCount`). */
  lead = 0,
) {
  const [state, setState] = useState({ key: resetKey, pages: 1 });
  // A new filter starts at the first page, and forgets how far the old one was opened.
  if (state.key !== resetKey) setState({ key: resetKey, pages: 1 });
  const pages = state.key === resetKey ? state.pages : 1;
  const count = visibleCount(items.length, pages, lead);
  // Whatever holds the items: their links, in order, one per item.
  const listRef = useRef<E>(null);
  const focusAt = useRef<number | null>(null);

  useEffect(() => {
    if (focusAt.current === null) return;
    const links = listRef.current?.querySelectorAll<HTMLElement>("a[href]");
    links?.[focusAt.current]?.focus();
    focusAt.current = null;
  }, [count]);

  return {
    visible: items.slice(0, count),
    count,
    total: items.length,
    hasMore: count < items.length,
    listRef,
    /** How many show before "ดูเพิ่ม": with nothing more than this, LoadMore stays hidden. */
    firstPage: PAGE_SIZE + lead,
    more() {
      focusAt.current = count;
      setState({ key: resetKey, pages: pages + 1 });
    },
  };
}
