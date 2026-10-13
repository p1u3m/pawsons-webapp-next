"use client";

import { useState } from "react";
import { ContentCard } from "@/components/content-card";
import { chipButton } from "@/components/paper-ui";
import { pillButton } from "@/components/pill-button";
import { LANGUAGES, type CategoryRow, type ContentRow } from "@/lib/posts";

const ALL = "all";

/** One row of filter chips; aria-pressed marks the one that is on. */
function ChipGroup({
  label,
  title,
  options,
  active,
  onChange,
}: {
  label: string;
  /** The short word shown before the row, so the two rows read apart. */
  title: string;
  options: { value: string; label: string; lang?: string }[];
  active: string;
  onChange: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span aria-hidden="true" className="w-11 text-body-sm font-semibold text-ink-muted">
        {title}
      </span>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          lang={o.lang}
          aria-pressed={active === o.value}
          onClick={() => onChange(o.value)}
          className={chipButton}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/**
 * The list with its category and language chips. All posts arrive from the
 * server; the chips only hide some, and both filters apply together.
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
  const shown = posts.filter(
    (p) =>
      (category === ALL || p.category === category) &&
      (language === ALL || p.language === language),
  );

  // A chip for a category or language with no posts at all would lead nowhere.
  const categoryOptions = [
    { value: ALL, label: "ทั้งหมด" },
    ...categories
      .filter((c) => posts.some((p) => p.category === c.slug))
      .map((c) => ({ value: c.slug, label: c.label })),
  ];
  const languageOptions = [
    { value: ALL, label: "ทุกภาษา" },
    ...LANGUAGES.filter((l) => posts.some((p) => p.language === l.code)).map((l) => ({
      value: l.code,
      label: l.label,
      lang: l.code,
    })),
  ];

  function reset() {
    setCategory(ALL);
    setLanguage(ALL);
  }

  return (
    <>
      <div className="grid gap-2">
        <ChipGroup
          label="กรองตามหมวด"
          title="หมวด"
          options={categoryOptions}
          active={category}
          onChange={setCategory}
        />
        {/* Only worth showing when the posts come in more than one language. */}
        {languageOptions.length > 2 ? (
          <ChipGroup
            label="กรองตามภาษา"
            title="ภาษา"
            options={languageOptions}
            active={language}
            onChange={setLanguage}
          />
        ) : null}
      </div>
      {shown.length === 0 ? (
        <div className="grid justify-items-center gap-3 rounded-card-sm bg-paper-soft px-6 py-12 text-center">
          <p className="text-lead font-semibold">ยังไม่มีเรื่องที่ตรงกับตัวกรองนี้</p>
          <p className="text-body-sm text-ink-muted">ลองเลือกหมวดหรือภาษาอื่นดูนะ</p>
          <button
            type="button"
            onClick={reset}
            className={pillButton({ variant: "secondary", size: "sm" })}
          >
            ดูทั้งหมด
          </button>
        </div>
      ) : null}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {shown.map((post) => (
          <li key={post.id} className="min-w-0">
            <ContentCard post={post} />
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">
        แสดง {shown.length} เรื่อง
      </p>
    </>
  );
}
