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
        "flex gap-1.5 text-body-sm font-bold text-ink",
        stacked ? "min-w-0 flex-col md:flex-row md:items-center" : "items-center",
      )}
    >
      {label}
      <span className="relative grid min-w-0">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value as K)}
          className="min-h-12 w-full min-w-0 cursor-pointer appearance-none rounded-full border-2 border-line-strong bg-white pr-11 pl-5 text-body font-semibold text-ink hover:border-ink-faint focus-visible:border-(--finch-bar) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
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
          className="pointer-events-none absolute top-1/2 right-5 -translate-y-1/2 text-ink-muted"
        />
      </span>
    </label>
  );
}
