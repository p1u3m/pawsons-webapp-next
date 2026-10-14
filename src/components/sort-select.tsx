import { CaretDownIcon } from "@phosphor-icons/react";

/** The "เรียงตาม" menu shared by the lists: a native select, so it works with every keyboard and screen reader. */
export function SortSelect<K extends string>({
  value,
  options,
  onChange,
}: {
  value: K;
  options: readonly { key: K; label: string }[];
  onChange: (key: K) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-body-sm font-semibold text-ink-soft">
      เรียงตาม
      <span className="relative grid">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value as K)}
          className="min-h-11 appearance-none rounded-full border border-ink/10 bg-paper pr-10 pl-4 text-body font-semibold text-ink md:text-body-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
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
