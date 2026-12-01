"use client";

import { useId, useRef } from "react";
import { ArrowsDownUpIcon, CaretDownIcon, CheckIcon, XIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export type SortOption<K extends string> = { key: K; label: string };

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/**
 * Sort for phones: one small pill that names the current order ("เรียง: แนะนำ") and opens a sheet
 * from the bottom of the screen with one large row per order. A tap picks and closes. From md the
 * sheet is a small centred dialog. Built on <dialog>, so Escape, focus and the backdrop just work.
 */
export function SortButton<K extends string>({
  value,
  options,
  onChange,
  title = "เรียงตาม",
  className,
}: {
  value: K;
  options: readonly SortOption<K>[];
  onChange: (key: K) => void;
  title?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const current = options.find((o) => o.key === value) ?? options[0];

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
        className={cn(
          "press inline-flex min-h-11 items-center gap-2 rounded-full bg-white pr-3 pl-4 text-body-sm text-ink [--depth:3px] [--ledge:rgb(0_0_0/0.12)]",
          focus,
          className,
        )}
      >
        <ArrowsDownUpIcon size={18} weight="bold" aria-hidden className="text-(--finch-bar)" />
        <span className="text-ink-muted">เรียง:</span>
        <span className="font-bold">{current.label}</span>
        <CaretDownIcon size={14} weight="bold" aria-hidden className="text-ink-muted" />
      </button>

      <dialog
        ref={ref}
        aria-labelledby={titleId}
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
        className={cn(
          // Phone: a sheet along the bottom edge. md and up: a small dialog in the middle.
          "m-0 mt-auto w-full max-w-none rounded-t-(--finch-r-card) bg-cream p-0 text-ink backdrop:bg-ink/40",
          "md:m-auto md:w-[min(100%-32px,380px)] md:rounded-(--finch-r-card)",
        )}
      >
        <div className="grid max-h-[85dvh] gap-1 overflow-y-auto px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <span aria-hidden className="mx-auto mb-1 h-1.5 w-10 rounded-full bg-ink/15 md:hidden" />
          <div className="flex items-center justify-between px-2 pb-1">
            <h2 id={titleId} className="text-title font-bold">
              {title}
            </h2>
            <button
              type="button"
              aria-label="ปิด"
              onClick={() => ref.current?.close()}
              className={cn("grid size-11 place-items-center rounded-full text-ink", focus)}
            >
              <XIcon size={20} weight="bold" aria-hidden />
            </button>
          </div>
          <div role="radiogroup" aria-labelledby={titleId} className="grid gap-1">
            {options.map((o) => {
              const on = o.key === value;
              return (
                <button
                  key={o.key}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  autoFocus={on}
                  onClick={() => {
                    onChange(o.key);
                    ref.current?.close();
                  }}
                  className={cn(
                    "flex min-h-14 items-center justify-between gap-3 rounded-(--finch-r-tile) px-4 text-left text-body",
                    on
                      ? "bg-white font-bold text-ink shadow-[0_2px_0_rgb(0_0_0/0.08)]"
                      : "hover:bg-paper-soft",
                    focus,
                  )}
                >
                  {o.label}
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-7 shrink-0 place-items-center rounded-full",
                      on ? "bg-(--finch-bar) text-white" : "border-2 border-line-strong",
                    )}
                  >
                    {on ? <CheckIcon size={16} weight="bold" /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </dialog>
    </>
  );
}
