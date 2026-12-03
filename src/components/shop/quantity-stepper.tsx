"use client";

import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

const button =
  "grid size-11 place-items-center rounded-full bg-paper-soft text-ink hover:bg-cream aria-disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green";

/** A quantity with minus and plus. At a limit a press does nothing and says so to assistive tech. */
export function QuantityStepper({
  value,
  min = 1,
  max,
  onChange,
  label,
  className,
}: {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  label?: string;
  className?: string;
}) {
  const { tr } = useT();
  return (
    <div
      role="group"
      aria-label={label ?? tr("จำนวน", "Quantity")}
      className={cn("inline-flex items-center gap-1", className)}
    >
      <button
        type="button"
        aria-label={tr("ลดจำนวน", "Decrease quantity")}
        aria-disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={button}
      >
        <MinusIcon size={18} weight="bold" aria-hidden="true" />
      </button>
      <output aria-live="polite" className="min-w-8 text-center text-body font-semibold">
        {value}
      </output>
      <button
        type="button"
        aria-label={tr("เพิ่มจำนวน", "Increase quantity")}
        aria-disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={button}
      >
        <PlusIcon size={18} weight="bold" aria-hidden="true" />
      </button>
    </div>
  );
}
