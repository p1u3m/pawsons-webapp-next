"use client";

import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ContentCard } from "@/components/content-card";
import { roundButton } from "@/components/paper-ui";
import { useT } from "@/lib/i18n/client";
import type { ContentRow } from "@/lib/posts";
import { cn } from "@/lib/utils";

function shuffled<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * A titled strip of posts you can swipe, scroll, or step with the two arrows (a page at a time,
 * each card snaps in place). The page is static, so the server sends a pool of posts in
 * newest-first order and the browser picks `show` of them in a new random order on every load.
 * The strip stays hidden for that one moment, so the cards never visibly reshuffle.
 */
export function ContentCarousel({
  title,
  posts,
  show = 16,
}: {
  title: string;
  posts: ContentRow[];
  show?: number;
}) {
  const { tr } = useT();
  const headingId = useId();
  const strip = useRef<HTMLUListElement>(null);
  const [items, setItems] = useState(() => posts.slice(0, show));
  const [ready, setReady] = useState(false);
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    setItems(shuffled(posts).slice(0, show));
    setReady(true);
  }, [posts, show]);

  const measure = useCallback(() => {
    const el = strip.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    el.scrollLeft = 0; // a new order always starts at the first card
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(el);
    return () => watcher.disconnect();
  }, [items, measure]);

  function step(direction: 1 | -1) {
    const el = strip.current;
    if (!el) return;
    // One page: the strip's width plus the gap, so the next whole card lands on the edge.
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({ left: direction * (el.clientWidth + gap), behavior: "auto" });
  }

  const scrollable = !(edge.start && edge.end);

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <h3 id={headingId} className="text-title text-balance">
          {title}
        </h3>
        {scrollable ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              disabled={edge.start}
              aria-label={`${title}: ${tr("ก่อนหน้า", "previous")}`}
              className={cn(roundButton, "disabled:pointer-events-none disabled:opacity-40")}
            >
              <CaretLeftIcon size={20} weight="bold" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              disabled={edge.end}
              aria-label={`${title}: ${tr("ถัดไป", "next")}`}
              className={cn(roundButton, "disabled:pointer-events-none disabled:opacity-40")}
            >
              <CaretRightIcon size={20} weight="bold" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
      {/* The strip stays inside the column. Each card is exactly a half (a quarter from md) of its
          width, so a page is whole cards and nothing is cut at the edge. */}
      <ul
        ref={strip}
        onScroll={measure}
        aria-labelledby={headingId}
        data-ready={ready}
        className={cn(
          "flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pt-1 pb-2 [overflow-anchor:none] [scrollbar-width:none] md:gap-4",
          !ready && "invisible",
        )}
      >
        {items.map((post) => (
          <li
            key={post.id}
            className="basis-[calc((100%-0.75rem)/2)] shrink-0 snap-start md:basis-[calc((100%-3rem)/4)]"
          >
            <ContentCard post={post} className="h-full" />
          </li>
        ))}
      </ul>
    </div>
  );
}
