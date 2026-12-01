"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Segmented switch (About, Details, Traits): the chosen one lifts onto a white pill. A group of
 * toggle buttons, so it suits switching what a section shows; it does not need tab panels.
 */
export function KitTabs({
  items,
  label,
  onChange,
}: {
  items: string[];
  label: string;
  onChange?: (index: number) => void;
}) {
  const [active, setActive] = useState(0);
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-full bg-paper-soft p-1">
      {items.map((item, i) => (
        <button
          key={item}
          type="button"
          aria-pressed={i === active}
          onClick={() => {
            setActive(i);
            onChange?.(i);
          }}
          className={cn(
            "min-h-11 flex-1 rounded-full px-3 text-body-sm font-bold",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
            i === active
              ? "bg-white text-ink shadow-[0_2px_0_rgb(0_0_0/0.08)]"
              : "text-ink-muted hover:text-ink",
          )}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
