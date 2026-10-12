import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const base =
  "group/pill inline-flex items-center justify-center gap-3 whitespace-nowrap tiny:whitespace-normal";

const sizes = {
  md: "min-h-12 px-[22px] py-2.5 text-body tiny:px-3.5 tiny:text-body-sm",
  sm: "min-h-12 px-[18px] py-2 text-body-sm",
};

const tones = {
  /** The one main action: yellow pill on a warm ledge. */
  primary:
    "press border-transparent bg-sun text-sun-ink [--depth:3px] [--ledge:var(--color-ledge-warm)]",
  secondary:
    "press border-ink/10 bg-cream text-ink [--depth:3px] hover:border-ink/18 [&_[data-slot=disc]]:bg-ink/5 hover:[&_[data-slot=disc]]:bg-ink/8",
};

type PillOptions = {
  variant?: keyof typeof tones;
  size?: keyof typeof sizes;
};

/**
 * Pawsons pill button classes, for <Link>, <a> and <button> alike:
 *   <Link className={pillButton()} href="/quiz">Start</Link>
 */
export function pillButton({
  variant = "primary",
  size = "md",
}: PillOptions = {}) {
  return cn(
    base,
    "rounded-full border font-semibold",
    sizes[size],
    tones[variant],
  );
}

/**
 * Round icon chip at the end of a pill button; nudges up-right on hover.
 * Its negative margin tightens the pill's right padding around it.
 */
export function IconDisc({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      data-slot="disc"
      aria-hidden="true"
      className={cn(
        "-my-0.5 -mr-3 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-ink/8 text-body-sm group-hover/pill:translate-x-0.5 group-hover/pill:-translate-y-0.5",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Inline text link; an aria-hidden arrow inside nudges on hover. */
export const textLink =
  "inline-flex min-h-11 items-center gap-1.5 text-body font-medium whitespace-nowrap text-ink hover:[&>[aria-hidden=true]]:translate-x-0.5 hover:[&>[aria-hidden=true]]:-translate-y-0.5";
