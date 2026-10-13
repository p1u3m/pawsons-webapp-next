"use client";

import { pillButton } from "@/components/pill-button";
import { PAGE_SIZE } from "@/lib/paging";

/** "แสดง 12 จาก 30 รายการ" and a "ดูเพิ่ม" button. Nothing at all while everything fits on one page. */
export function LoadMore({
  count,
  total,
  noun,
  hasMore,
  onMore,
}: {
  count: number;
  total: number;
  noun: string;
  hasMore: boolean;
  onMore: () => void;
}) {
  if (total <= PAGE_SIZE) return null;
  return (
    <div className="grid justify-items-center gap-3">
      <p aria-live="polite" data-testid="load-more-count" className="text-body-sm text-ink-muted">
        แสดง {count} จาก {total} {noun}
      </p>
      {hasMore ? (
        <button type="button" onClick={onMore} className={pillButton({ variant: "secondary" })}>
          ดูเพิ่ม
        </button>
      ) : null}
    </div>
  );
}
