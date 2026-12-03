"use client";

import { useState } from "react";
import { ContentCard } from "@/components/content-card";
import { CharacterRow, FeaturedPost, PostRows } from "@/components/contents-feed";
import { LoadMore } from "@/components/load-more";
import { kitButton } from "@/components/kit/kit";
import { SortButton } from "@/components/kit/sort-button";
import { scrollRow } from "@/components/layout/page-layout";
import { cn } from "@/lib/utils";
import { postSortOptions, sortPosts, type PostSortKey } from "@/lib/contents-sort";
import type { CategoryRow, ContentRow } from "@/lib/posts";
import { useT } from "@/lib/i18n/client";
import { characters } from "@/lib/data";
import { PAGE_SIZE } from "@/lib/paging";
import { usePaged } from "@/lib/use-paged";

const ALL = "all";
/** How many posts after the first one are shown as rows before the boxes start. */
const ROWS = 4;
/**
 * The large post and the rows come on top of the first page, so its boxes fill two rows of four
 * (1 + 4 + 8 = 13). Each "ดูเพิ่ม" then adds a page of 12: three more rows.
 */
const LEAD = 1 + ROWS + 8 - PAGE_SIZE;

type Option = { value: string; label: string };

/** One segment of the category switch: quieter than a chip, a cream lift when on. */
const segmentButton =
  "inline-flex min-h-10 items-center rounded-full px-3.5 text-body-sm font-semibold text-ink-muted hover:text-ink aria-pressed:bg-cream aria-pressed:text-ink aria-pressed:shadow-soft";

/** A set of toggle buttons; aria-pressed marks the one that is on. */
function FilterGroup({
  label,
  options,
  active,
  onChange,
  className,
  buttonClass,
}: {
  label: string;
  options: Option[];
  active: string;
  onChange: (value: string) => void;
  className: string;
  buttonClass: string;
}) {
  return (
    <div role="group" aria-label={label} className={className}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={active === o.value}
          onClick={() => onChange(o.value)}
          className={buttonClass}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/**
 * The list under one filter bar: a category switch, the sort pill and a count of what is
 * shown. The server sends only the posts in the site's language; the filters hide some.
 */
export function ContentsBrowser({
  posts,
  categories,
}: {
  posts: ContentRow[];
  categories: CategoryRow[];
}) {
  const [category, setCategory] = useState(ALL);
  const [character, setCharacter] = useState(ALL);
  const [sort, setSort] = useState<PostSortKey>("newest");
  const shown = sortPosts(
    posts.filter(
      (p) =>
        (category === ALL || p.category === category) &&
        (character === ALL || p.character_type === character),
    ),
    sort,
  );
  const paged = usePaged<ContentRow, HTMLDivElement>(
    shown,
    `${category}|${character}|${sort}`,
    LEAD,
  );

  // An option with no posts at all would lead nowhere.
  const { tr } = useT();
  const categoryOptions: Option[] = [
    { value: ALL, label: tr("ทั้งหมด", "All") },
    ...categories
      .filter((c) => posts.some((p) => p.category === c.slug))
      .map((c) => ({ value: c.slug, label: c.label })),
  ];

  // Only characters that have a post, in the characters' own order.
  const withPosts = characters.filter((c) => posts.some((p) => p.character_type === c.type));

  // One page mixes three shapes: the first post large, the next few as rows, the rest as boxes.
  const [featured, ...others] = paged.visible;
  const rows = others.slice(0, ROWS);
  const boxes = others.slice(ROWS);
  const isNewest = sort === "newest";

  function reset() {
    setCategory(ALL);
    setCharacter(ALL);
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      {/* A computer: one toolbar row. A phone: the two switches side by side in a row that
          scrolls sideways, then the two pills sharing the next row. */}
      <div className="grid gap-2 md:flex md:flex-wrap md:items-center md:gap-3">
        <div className={cn(scrollRow, "gap-3")}>
          {/* A few categories: a quiet switch, not big chips. */}
          <FilterGroup
            label={tr("กรองตามหมวด", "Filter by category")}
            options={categoryOptions}
            active={category}
            onChange={setCategory}
            className="inline-flex rounded-full bg-paper-soft p-0.5"
            buttonClass={segmentButton}
          />
        </div>
        {/* The kit's pills: a sheet from the bottom on a phone, a menu under the pill on a computer. */}
        <div className="flex min-w-0 grow items-center gap-2">
          <SortButton
            value={sort}
            options={postSortOptions(tr)}
            onChange={setSort}
            className="shrink-0"
          />
          {/* Not shown: screen readers still hear how many posts the filters leave. */}
          <p role="status" className="sr-only">
            {tr(
              `${shown.length} เรื่อง`,
              `${shown.length} ${shown.length === 1 ? "story" : "stories"}`,
            )}
          </p>
        </div>
      </div>
      {withPosts.length > 1 ? (
        <div
          className={cn(
            scrollRow,
            "items-start gap-3 md:flex-nowrap md:overflow-x-auto lg:grid lg:auto-cols-fr lg:grid-flow-col lg:justify-items-center lg:gap-0",
          )}
        >
          <CharacterRow
            types={withPosts.map((c) => c.type)}
            active={character}
            onChange={setCharacter}
            all={ALL}
          />
        </div>
      ) : null}
      {shown.length === 0 ? (
        <div className="grid justify-items-center gap-3 rounded-card-sm bg-paper-soft px-6 py-12 text-center">
          <p className="text-lead font-semibold">
            {tr("ยังไม่มีเรื่องที่ตรงกับตัวกรองนี้", "No stories match this filter yet")}
          </p>
          <p className="text-body-sm text-ink-muted">
            {tr("ลองเลือกหมวดหรือตัวละครอื่นดูนะ", "Try another category or character.")}
          </p>
          <button
            type="button"
            onClick={reset}
            className={kitButton({ tone: "outline", size: "sm" })}
          >
            {tr("ดูทั้งหมด", "See all")}
          </button>
        </div>
      ) : null}
      {/* "Show more" moves focus to the first new post: the hook reads the links in here, in order. */}
      <div ref={paged.listRef} className="grid grid-cols-1 gap-6">
        {featured ? (
          <ul>
            <li>
              <FeaturedPost post={featured} categories={categories} isNew={isNewest} />
            </li>
          </ul>
        ) : null}
        {rows.length > 0 ? (
          <section aria-labelledby="contents-rows" className="grid gap-3">
            <h2 id="contents-rows" className="px-1 text-lead font-bold">
              {isNewest ? tr("ล่าสุด", "Latest") : tr("เรื่องถัดไป", "Up next")}
            </h2>
            <PostRows posts={rows} categories={categories} />
          </section>
        ) : null}
        {boxes.length > 0 ? (
          <section aria-labelledby="contents-boxes" className="grid gap-3">
            <h2 id="contents-boxes" className="px-1 text-lead font-bold">
              {tr("เรื่องอื่น ๆ", "More stories")}
            </h2>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {boxes.map((post) => (
                <li key={post.id} className="min-w-0">
                  <ContentCard post={post} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
      <LoadMore
        count={paged.count}
        total={paged.total}
        noun={tr("เรื่อง", "stories")}
        hasMore={paged.hasMore}
        onMore={paged.more}
        firstPage={paged.firstPage}
      />
    </div>
  );
}
