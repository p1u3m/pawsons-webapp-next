"use client";

import { useState } from "react";
import { ContentCard } from "@/components/content-card";
import { LoadMore } from "@/components/load-more";
import { PawPrintIcon } from "@phosphor-icons/react";
import { kitButton } from "@/components/kit/kit";
import { SortButton } from "@/components/kit/sort-button";
import { POST_SORT_OPTIONS, sortPosts, type PostSortKey } from "@/lib/contents-sort";
import { LANGUAGES, type CategoryRow, type ContentRow } from "@/lib/posts";
import { characters } from "@/lib/data";
import { usePaged } from "@/lib/use-paged";

const ALL = "all";

type Option = { value: string; label: string; lang?: string };

/** One segment of the language switch: quieter than a chip, a cream lift when on. */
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
          lang={o.lang}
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
 * The list under one filter bar: category chips on the left, a small language
 * switch on the right, and a count of what is shown. All posts arrive from the
 * server; the filters only hide some, and both apply together.
 */
export function ContentsBrowser({
  posts,
  categories,
}: {
  posts: ContentRow[];
  categories: CategoryRow[];
}) {
  const [category, setCategory] = useState(ALL);
  const [language, setLanguage] = useState(ALL);
  const [character, setCharacter] = useState(ALL);
  const [sort, setSort] = useState<PostSortKey>("newest");
  const shown = sortPosts(
    posts.filter(
      (p) =>
        (category === ALL || p.category === category) &&
        (language === ALL || p.language === language) &&
        (character === ALL || p.character_type === character),
    ),
    sort,
  );
  const paged = usePaged(shown, `${category}|${language}|${character}|${sort}`);

  // An option with no posts at all would lead nowhere.
  const categoryOptions: Option[] = [
    { value: ALL, label: "ทั้งหมด" },
    ...categories
      .filter((c) => posts.some((p) => p.category === c.slug))
      .map((c) => ({ value: c.slug, label: c.label })),
  ];
  const languageOptions: Option[] = [
    { value: ALL, label: "ทุกภาษา" },
    ...LANGUAGES.filter((l) => posts.some((p) => p.language === l.code)).map((l) => ({
      value: l.code,
      label: l.label,
      lang: l.code,
    })),
  ];

  // Only characters that have a post, in the characters' own order.
  const characterOptions = [
    { key: ALL, label: "ทุกตัวละคร" },
    ...characters
      .filter((c) => posts.some((p) => p.character_type === c.type))
      .map((c) => ({ key: c.type, label: `${c.type} · ${c.name}` })),
  ];

  function reset() {
    setCategory(ALL);
    setLanguage(ALL);
    setCharacter(ALL);
  }

  return (
    <>
      <div className="grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          {/* A few categories: the same quiet switch as the languages, not big chips. */}
          <FilterGroup
            label="กรองตามหมวด"
            options={categoryOptions}
            active={category}
            onChange={setCategory}
            className="inline-flex rounded-full bg-paper-soft p-0.5"
            buttonClass={segmentButton}
          />
          {/* Only worth showing when the posts come in more than one language. */}
          {languageOptions.length > 2 ? (
            <FilterGroup
              label="กรองตามภาษา"
              options={languageOptions}
              active={language}
              onChange={setLanguage}
              className="inline-flex rounded-full bg-paper-soft p-0.5"
              buttonClass={segmentButton}
            />
          ) : null}
        </div>
        {/* The kit's pills: a sheet from the bottom on a phone, a menu under the pill on a computer. */}
        <div className="flex flex-wrap items-center gap-2">
          <SortButton
            title="ตัวละคร"
            prefix="ตัวละคร:"
            icon={
              <PawPrintIcon
                size={18}
                weight="fill"
                aria-hidden
                className="shrink-0 text-(--finch-bar)"
              />
            }
            value={character}
            options={characterOptions}
            onChange={setCharacter}
            className="max-w-64"
          />
          <SortButton value={sort} options={POST_SORT_OPTIONS} onChange={setSort} />
          <p role="status" className="ml-auto px-1 text-body-sm text-ink-muted">
            {shown.length} เรื่อง
          </p>
        </div>
      </div>
      {shown.length === 0 ? (
        <div className="grid justify-items-center gap-3 rounded-card-sm bg-paper-soft px-6 py-12 text-center">
          <p className="text-lead font-semibold">ยังไม่มีเรื่องที่ตรงกับตัวกรองนี้</p>
          <p className="text-body-sm text-ink-muted">ลองเลือกหมวด ภาษา หรือตัวละครอื่นดูนะ</p>
          <button
            type="button"
            onClick={reset}
            className={kitButton({ tone: "outline", size: "sm" })}
          >
            ดูทั้งหมด
          </button>
        </div>
      ) : null}
      <ul ref={paged.listRef} className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {paged.visible.map((post) => (
          <li key={post.id} className="min-w-0">
            <ContentCard post={post} />
          </li>
        ))}
      </ul>
      <LoadMore
        count={paged.count}
        total={paged.total}
        noun="เรื่อง"
        hasMore={paged.hasMore}
        onMore={paged.more}
      />
    </>
  );
}
