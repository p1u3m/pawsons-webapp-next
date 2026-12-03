"use client";

import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import { FinchSectionTitle } from "./finch-ui";

const arrow =
  "finch-press grid size-11 place-items-center rounded-full bg-(--finch-card) text-ink shadow-(--finch-ledge-sm) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:pointer-events-none disabled:opacity-40";

/**
 * A titled strip of cards in two rows that you swipe, scroll or step with two arrows, a page at a
 * time. It stays inside the page column and a page is whole columns (two on phones, four from md),
 * so no card is cut at the screen edge. The cards are `<li>`s rendered by the server.
 */
export function SnapStrip({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const { tr } = useT();
  const headingId = useId();
  const strip = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });
  const [pages, setPages] = useState({ count: 1, current: 0 });

  /** One page: the strip's width plus the gap, so the next whole column lands on the edge. */
  const pageWidth = (el: HTMLElement) =>
    el.clientWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);

  const measure = useCallback(() => {
    const el = strip.current;
    if (!el) return;
    const width = pageWidth(el);
    const count = Math.max(1, Math.round((el.scrollWidth + width - el.clientWidth) / width));
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setEdge({ start: el.scrollLeft <= 4, end });
    setPages({ count, current: end ? count - 1 : Math.round(el.scrollLeft / width) });
  }, []);

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(el);
    return () => watcher.disconnect();
  }, [measure]);

  function step(direction: 1 | -1) {
    const el = strip.current;
    if (!el) return;
    el.scrollBy({ left: direction * pageWidth(el), behavior: "auto" });
  }

  function goTo(page: number) {
    const el = strip.current;
    if (!el) return;
    el.scrollTo({ left: page * pageWidth(el), behavior: "auto" });
  }

  const scrollable = !(edge.start && edge.end);

  return (
    <>
      <FinchSectionTitle
        id={headingId}
        action={
          <span className="flex items-center gap-2">
            {action}
            {scrollable ? (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  disabled={edge.start}
                  aria-label={`${title}: ${tr("ก่อนหน้า", "previous")}`}
                  className={arrow}
                >
                  <CaretLeftIcon size={20} weight="bold" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  disabled={edge.end}
                  aria-label={`${title}: ${tr("ถัดไป", "next")}`}
                  className={arrow}
                >
                  <CaretRightIcon size={20} weight="bold" aria-hidden="true" />
                </button>
              </>
            ) : null}
          </span>
        }
      >
        {title}
      </FinchSectionTitle>
      <ul
        ref={strip}
        onScroll={measure}
        aria-labelledby={headingId}
        className={cn(
          "grid snap-x snap-mandatory auto-cols-[calc((100%-0.75rem)/2)] grid-flow-col grid-rows-2 gap-3 overflow-x-auto overscroll-x-contain pt-1 pb-2 [scrollbar-width:none] md:auto-cols-[calc((100%-3rem)/4)] md:gap-4",
          "[&>li]:snap-start",
        )}
      >
        {children}
      </ul>
      {scrollable ? (
        // Page dots: they tell a phone that the strip swipes, and how far there is to go.
        <div className="-mt-3 flex justify-center">
          {Array.from({ length: pages.count }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`${title}: ${tr(`หน้า ${i + 1} จาก ${pages.count}`, `page ${i + 1} of ${pages.count}`)}`}
              aria-current={i === pages.current ? "true" : undefined}
              className="group grid min-h-11 min-w-6 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <span
                className={cn(
                  "block h-2 rounded-full transition-[width,background-color]",
                  i === pages.current
                    ? "w-5 bg-(--finch-bar)"
                    : "w-2 bg-ink/20 group-hover:bg-ink/40",
                )}
              />
            </button>
          ))}
        </div>
      ) : null}
    </>
  );
}
