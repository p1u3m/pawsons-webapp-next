import { useEffect, useRef, useState } from "react";
import { visibleCount } from "./paging";

/**
 * Shows a long list a page at a time. `resetKey` names the current filter: when it changes the list
 * goes back to the first page. After "more", keyboard focus moves to the first new item's link.
 */
export function usePaged<T>(items: T[], resetKey: string) {
  const [state, setState] = useState({ key: resetKey, pages: 1 });
  // A new filter starts at the first page, and forgets how far the old one was opened.
  if (state.key !== resetKey) setState({ key: resetKey, pages: 1 });
  const pages = state.key === resetKey ? state.pages : 1;
  const count = visibleCount(items.length, pages);
  const listRef = useRef<HTMLUListElement>(null);
  const focusAt = useRef<number | null>(null);

  useEffect(() => {
    if (focusAt.current === null) return;
    const links = listRef.current?.querySelectorAll<HTMLElement>(":scope > li a");
    links?.[focusAt.current]?.focus();
    focusAt.current = null;
  }, [count]);

  return {
    visible: items.slice(0, count),
    count,
    total: items.length,
    hasMore: count < items.length,
    listRef,
    more() {
      focusAt.current = count;
      setState({ key: resetKey, pages: pages + 1 });
    },
  };
}
