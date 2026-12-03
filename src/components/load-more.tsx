"use client";

import { pillButton } from "@/components/pill-button";
import { useT } from "@/lib/i18n/client";
import { PAGE_SIZE } from "@/lib/paging";

/** "แสดง 12 จาก 30 รายการ" and a "ดูเพิ่ม" button. Nothing at all while everything fits on one page. */
export function LoadMore({
  count,
  total,
  noun,
  hasMore,
  onMore,
  firstPage = PAGE_SIZE,
}: {
  count: number;
  total: number;
  noun: string;
  hasMore: boolean;
  onMore: () => void;
  /** How many the first page shows; a list that fits in it needs no count and no button. */
  firstPage?: number;
}) {
  const { tr } = useT();
  if (total <= firstPage) return null;
  return (
    <div className="grid justify-items-center gap-3">
      <p aria-live="polite" data-testid="load-more-count" className="text-body-sm text-ink-muted">
        {tr(`แสดง ${count} จาก ${total} ${noun}`, `Showing ${count} of ${total} ${noun}`)}
      </p>
      {hasMore ? (
        <button type="button" onClick={onMore} className={pillButton({ variant: "secondary" })}>
          {tr("ดูเพิ่ม", "Show more")}
        </button>
      ) : null}
    </div>
  );
}
