"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { ArrowCounterClockwiseIcon, TrashIcon, XCircleIcon } from "@phosphor-icons/react";
import type { FormState } from "@/lib/admin/form";
import { cn } from "@/lib/utils";
import { adminButton } from "./admin-ui";

const ICONS = { trash: TrashIcon, refund: ArrowCounterClockwiseIcon, cancel: XCircleIcon };
const PANEL_WIDTH = 320;

/**
 * The one way the admin asks before something it cannot undo (delete, refund, cancel): a button,
 * then a panel that floats under it with what will happen and a red confirm. The page keeps its
 * layout; Escape or a click outside closes the panel. `onConfirm` is a Server Action; the panel
 * closes when it answers `ok` and shows its `error` otherwise.
 */
export function ConfirmAction({
  label,
  icon,
  tone = "quiet",
  question,
  confirmLabel,
  pendingLabel,
  cancelLabel,
  onConfirm,
  children,
}: {
  label: string;
  icon?: keyof typeof ICONS;
  /** "quiet" in a page header, "danger" inside a card or a row. */
  tone?: "quiet" | "danger";
  /** The panel's name for screen readers, e.g. "ยืนยันการลบโพสต์". */
  question: string;
  confirmLabel: string;
  pendingLabel: string;
  cancelLabel: string;
  onConfirm: () => Promise<FormState>;
  /** What will happen, said before it happens (and any choice that goes with it). */
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  // Where the panel starts, from the button's left edge: lined up with the button's right edge,
  // then moved just enough to keep a 16px margin from both sides of the screen.
  const [left, setLeft] = useState(0);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const root = useRef<HTMLDivElement>(null);
  const Icon = icon ? ICONS[icon] : null;

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (pending) return;
      if (event instanceof KeyboardEvent && event.key !== "Escape") return;
      if (event instanceof PointerEvent && root.current?.contains(event.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
    };
  }, [open, pending]);

  return (
    <div ref={root} className="relative w-fit">
      <button
        type="button"
        aria-expanded={open}
        className={adminButton(tone)}
        onClick={() => {
          setError("");
          const box = root.current?.getBoundingClientRect();
          if (box) {
            const width = Math.min(PANEL_WIDTH, window.innerWidth - 32);
            const wanted = box.right - width;
            const fitted = Math.min(Math.max(wanted, 16), window.innerWidth - 16 - width);
            setLeft(fitted - box.left);
          }
          setOpen(!open);
        }}
      >
        {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
        {label}
      </button>
      {open ? (
        <div
          role="group"
          aria-label={question}
          className={cn(
            "absolute top-full z-20 mt-2 grid w-[min(320px,calc(100vw-32px))] gap-3 rounded-tile border border-danger/30 bg-cream p-3 text-left shadow-card",
          )}
          style={{ left }}
        >
          <div className="grid gap-2 text-body-sm text-danger-ink">{children}</div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              autoFocus
              disabled={pending}
              className={adminButton("secondary")}
              onClick={() => setOpen(false)}
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              disabled={pending}
              className={adminButton("dangerSolid")}
              onClick={() =>
                start(async () => {
                  const result = await onConfirm();
                  if (result.error) setError(result.error);
                  else setOpen(false);
                })
              }
            >
              {pending ? pendingLabel : confirmLabel}
            </button>
          </div>
          {error ? (
            <p role="alert" className="text-caption text-danger-ink">
              {error}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
