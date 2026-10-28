"use client";

import { useState, useTransition } from "react";
import { TrashIcon } from "@phosphor-icons/react";
import type { FormState } from "@/lib/admin/form";
import { adminButton } from "./admin-ui";

/**
 * Delete for a detail page header (a post, a product): quiet, apart from Save, because it is
 * done rarely and never by accident. It asks once more in a panel that floats under the button,
 * so the page keeps its layout while the question is open. `action` is a Server Action that
 * deletes and redirects, or returns an error to show.
 */
export function ConfirmDeleteButton({
  label,
  question,
  warning,
  action,
}: {
  /** The button, e.g. "ลบโพสต์". */
  label: string;
  /** The name of the confirm panel, e.g. "ยืนยันการลบโพสต์". */
  question: string;
  /** What deleting means, said before it happens. */
  warning: string;
  action: () => Promise<FormState>;
}) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={confirming}
        className={adminButton("quiet")}
        onClick={() => setConfirming(!confirming)}
      >
        <TrashIcon aria-hidden="true" className="size-4" /> {label}
      </button>
      {confirming ? (
        <div
          role="group"
          aria-label={question}
          className="absolute top-full right-0 z-20 mt-2 grid w-[min(300px,calc(100vw-32px))] gap-2 rounded-tile border border-danger/30 bg-cream p-3 shadow-card"
        >
          <p className="text-body-sm text-danger-ink">{warning}</p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={pending}
              className={adminButton("secondary")}
              onClick={() => setConfirming(false)}
            >
              ไม่ลบ
            </button>
            <button
              type="button"
              disabled={pending}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-danger px-4 text-body-sm font-semibold text-cream hover:bg-danger-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-50"
              onClick={() =>
                start(async () => {
                  const result = await action();
                  if (result?.error) setError(result.error);
                })
              }
            >
              {pending ? "กำลังลบ…" : "ยืนยันลบ"}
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
