"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { ArrowsDownUpIcon, CaretDownIcon, CheckIcon, XIcon } from "@phosphor-icons/react";
import { Menu } from "@base-ui/react/menu";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

export type SortOption<K extends string> = { key: K; label: string };

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** md and up: a mouse and room around the button, so the list drops down from it. */
const WIDE = "(min-width: 48rem)";

/** The check circle beside each choice, filled in the theme colour when it is the current one. */
function Mark({ on, size }: { on: boolean; size: "sm" | "lg" }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full",
        size === "lg" ? "size-7" : "size-5",
        on ? "bg-(--finch-bar) text-white" : "border-2 border-line-strong",
      )}
    >
      {on ? <CheckIcon size={size === "lg" ? 16 : 12} weight="bold" /> : null}
    </span>
  );
}

/**
 * One small pill that names the current choice ("เรียง: แนะนำ") and opens the list of choices.
 * On a phone the list is a sheet from the bottom of the screen with one large row per choice; from
 * md it drops down under the pill like a menu. A tap or click picks and closes either way.
 *
 * Made for sorting, and fits any short single choice: pass `prefix` and `title` ("ตัวละคร").
 * The sheet is a <dialog> and the menu is Base UI's, so Escape, focus and arrow keys just work.
 */
export function SortButton<K extends string>({
  value,
  options,
  onChange,
  title,
  prefix,
  icon,
  className,
}: {
  value: K;
  options: readonly SortOption<K>[];
  onChange: (key: K) => void;
  /** The heading of the sheet, and the name of the list for screen readers. */
  title?: string;
  /** The quiet word before the current choice on the pill; "" leaves it to the icon. */
  prefix?: string;
  /** Replaces the up-down arrows at the start of the pill. */
  icon?: ReactNode;
  className?: string;
}) {
  const { lang, tr } = useT();
  title ??= tr("เรียงตาม", "Sort by");
  prefix ??= tr("เรียง:", "Sort:");
  const sheet = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [menuOpen, setMenuOpen] = useState(false);
  const current = options.find((o) => o.key === value) ?? options[0];

  function pick(key: K) {
    onChange(key);
    sheet.current?.close();
    setMenuOpen(false);
  }

  return (
    <>
      <Menu.Root
        open={menuOpen}
        onOpenChange={(open) => {
          // The same pill opens the menu on a wide screen and the sheet on a phone.
          if (open && !window.matchMedia(WIDE).matches) {
            sheet.current?.showModal();
            return;
          }
          setMenuOpen(open);
        }}
      >
        <Menu.Trigger
          aria-label={`${title}: ${current.label}`}
          className={cn(
            "press inline-flex min-h-11 max-w-full items-center gap-2 rounded-full bg-white pr-3 pl-4 text-body-sm text-ink [--depth:3px] [--ledge:rgb(0_0_0/0.12)]",
            focus,
            className,
          )}
        >
          {icon ?? (
            <ArrowsDownUpIcon
              size={18}
              weight="bold"
              aria-hidden
              className="shrink-0 text-(--finch-bar)"
            />
          )}
          {/* English words run longer than Thai: on a phone the icon stands for the word, so
              the pills stay on one row (the accessible name still says it in full). */}
          {prefix ? (
            <span className={cn("shrink-0 text-ink-muted", lang === "en" && "max-sm:hidden")}>
              {prefix}
            </span>
          ) : null}
          <span className="truncate font-bold">{current.label}</span>
          <CaretDownIcon
            size={14}
            weight="bold"
            aria-hidden
            className={cn("shrink-0 text-ink-muted transition-transform", menuOpen && "rotate-180")}
          />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner align="end" sideOffset={8} className="z-50 outline-none">
            <Menu.Popup
              aria-label={title}
              className="max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-(--finch-r-tile) bg-cream p-1.5 text-ink shadow-[0_12px_32px_rgb(0_0_0/0.14),0_0_0_1px_rgb(0_0_0/0.06)] transition-[opacity,scale] duration-150 outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0"
            >
              <Menu.RadioGroup value={value} onValueChange={(key) => pick(key as K)}>
                {options.map((o) => {
                  const on = o.key === value;
                  return (
                    <Menu.RadioItem
                      key={o.key}
                      value={o.key}
                      closeOnClick
                      className={cn(
                        "flex min-h-11 cursor-pointer items-center justify-between gap-6 rounded-xl px-3 text-body-sm whitespace-nowrap outline-none select-none data-highlighted:bg-white",
                        on ? "font-bold" : "text-ink-soft",
                      )}
                    >
                      {o.label}
                      <Mark on={on} size="sm" />
                    </Menu.RadioItem>
                  );
                })}
              </Menu.RadioGroup>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>

      <dialog
        ref={sheet}
        aria-labelledby={titleId}
        onClick={(e) => {
          if (e.target === e.currentTarget) sheet.current?.close();
        }}
        className="m-0 mt-auto w-full max-w-none rounded-t-(--finch-r-card) bg-cream p-0 text-ink backdrop:bg-ink/40"
      >
        <div className="grid max-h-[85dvh] gap-1 overflow-y-auto px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <span aria-hidden className="mx-auto mb-1 h-1.5 w-10 rounded-full bg-ink/15" />
          <div className="flex items-center justify-between px-2 pb-1">
            <h2 id={titleId} className="text-title font-bold">
              {title}
            </h2>
            <button
              type="button"
              aria-label={tr("ปิด", "Close")}
              onClick={() => sheet.current?.close()}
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
                  onClick={() => pick(o.key)}
                  className={cn(
                    "flex min-h-14 items-center justify-between gap-3 rounded-(--finch-r-tile) px-4 text-left text-body",
                    on
                      ? "bg-white font-bold text-ink shadow-[0_2px_0_rgb(0_0_0/0.08)]"
                      : "hover:bg-paper-soft",
                    focus,
                  )}
                >
                  {o.label}
                  <Mark on={on} size="lg" />
                </button>
              );
            })}
          </div>
        </div>
      </dialog>
    </>
  );
}
