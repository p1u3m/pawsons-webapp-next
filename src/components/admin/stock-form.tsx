"use client";

import { CheckIcon } from "@phosphor-icons/react";
import { setStock } from "@/app/[lang]/admin/products/actions";
import { adminButton, adminInput } from "./admin-ui";
import { useAdminForm } from "./use-admin-form";

/** Stock of one product, changed in place from the list (for counting or restocking). */
export function StockForm({ slug, title, stock }: { slug: string; title: string; stock: number }) {
  const { state, form, pending } = useAdminForm(setStock.bind(null, slug));
  return (
    // The server says what is wrong in Thai, so the browser's own number checks stay out of the way.
    <form {...form} noValidate className="grid gap-1">
      <div className="flex items-center gap-2">
        <input
          name="stock"
          type="number"
          inputMode="numeric"
          min={0}
          max={99999}
          defaultValue={stock}
          aria-label={`สต็อกของ ${title}`}
          className={`${adminInput} w-20 tabular-nums`}
        />
        <button
          type="submit"
          disabled={pending}
          aria-label={`บันทึกสต็อกของ ${title}`}
          className={`${adminButton("secondary")} px-3`}
        >
          {state.ok ? <CheckIcon aria-hidden="true" className="text-green-ink" /> : "บันทึก"}
        </button>
      </div>
      {state.error ? (
        <span role="alert" className="text-caption text-danger-ink">
          {state.error}
        </span>
      ) : null}
    </form>
  );
}
