import { CaretDownIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/** A labelled menu shared by the lists ("เรียงตาม", "ตัวละคร"): a native select, so it works with every keyboard and screen reader. */
export function SelectField<K extends string>({
  label,
  value,
  options,
  onChange,
  stacked = false,
}: {
  label: string;
  value: K;
  options: readonly { key: K; label: string }[];
  onChange: (key: K) => void;
  /** Label above a select that fills its column (below md only: two menus side by side on a phone). */
  stacked?: boolean;
}) {
  return (
    <label
      className={cn(
        "flex gap-2 text-body-sm font-semibold text-ink-soft",
        stacked ? "min-w-0 flex-col md:flex-row md:items-center" : "items-center",
      )}
    >
      {label}
      <span className="relative grid min-w-0">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value as K)}
          className="min-h-11 w-full min-w-0 appearance-none rounded-full border border-ink/10 bg-paper pr-10 pl-4 text-body font-semibold text-ink md:text-body-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
        >
          {options.map((option) => (
            <option key={option.key} value={option.key}>
              {option.label}
            </option>
          ))}
        </select>
        <CaretDownIcon
          size={16}
          weight="bold"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink-soft"
        />
      </span>
    </label>
  );
}
