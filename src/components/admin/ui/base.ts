import { cn } from "@/lib/utils";

// Class strings every admin piece shares: the focus ring, the card, fields, labels, buttons.

export const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export const adminCard = "rounded-tile border border-line bg-cream p-4 md:p-5";

export const adminInput = cn(
  "min-h-11 w-full min-w-0 rounded-tile border border-line-strong bg-cream px-3 py-2 text-body-sm text-ink",
  "placeholder:text-ink-faint disabled:opacity-60",
  focus,
);

export const adminLabel = "grid content-start gap-1.5 text-body-sm font-semibold text-ink-soft";

export const adminHint = "text-caption font-normal text-ink-muted";

const buttonTones = {
  primary: "bg-ink text-cream hover:bg-ink-soft",
  secondary: "border border-line-strong bg-cream text-ink hover:bg-paper-soft",
  danger: "bg-danger-tint text-danger-ink hover:bg-danger hover:text-cream",
  /** Rare and destructive, kept out of the way: text until hovered. */
  quiet: "px-3 text-danger-ink hover:bg-danger-tint",
  /** The final "yes" of a confirm panel. */
  dangerSolid: "bg-danger text-cream hover:bg-danger-ink",
};

export function adminButton(tone: keyof typeof buttonTones = "primary") {
  return cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-body-sm font-semibold whitespace-nowrap",
    "disabled:cursor-not-allowed disabled:opacity-50",
    focus,
    buttonTones[tone],
  );
}
