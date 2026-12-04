import { cn } from "@/lib/utils";

// Class strings every admin piece shares: the focus ring, the card, fields, labels, buttons.
// The look follows Pawstools (shadcn's neutral style); the colours come from globals.css.

export const focus =
  "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:border-ring";

export const adminCard = "rounded-xl border bg-card p-4 text-card-foreground shadow-xs md:p-5";

export const adminInput = cn(
  "h-9 w-full min-w-0 rounded-lg border border-input bg-transparent px-3 py-1 text-sm text-foreground shadow-xs",
  "placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
  focus,
);

export const adminLabel = "grid content-start gap-1.5 text-sm font-medium text-foreground";

export const adminHint = "text-xs font-normal text-muted-foreground";

const buttonTones = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "border bg-background text-foreground shadow-xs hover:bg-accent",
  danger: "bg-destructive/10 text-destructive hover:bg-destructive/20",
  /** Rare and destructive, kept out of the way: text until hovered. */
  quiet: "px-3 text-destructive hover:bg-destructive/10",
  /** The final "yes" of a confirm panel. */
  dangerSolid: "bg-destructive text-white hover:bg-destructive/90",
};

export function adminButton(tone: keyof typeof buttonTones = "primary") {
  return cn(
    "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium whitespace-nowrap",
    "disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
    focus,
    buttonTones[tone],
  );
}
