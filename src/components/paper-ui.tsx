import Link from "next/link";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/ssr";
import type { ComponentProps } from "react";
import { floatingButton, floatingSpot } from "@/components/finch/finch-shared";
import { cn } from "@/lib/utils";

/** Round cream button with an ink-blue icon (carousel arrows). */
export const roundButton =
  "grid size-[46px] shrink-0 place-items-center rounded-full bg-cream text-navy press [--depth:3px]";

/** The back button of a detail page: it floats beside the menu button and stays while the page scrolls. */
export function BackButton({
  href,
  label,
  className,
}: {
  href: string;
  label: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(floatingButton, floatingSpot.back, className)}
      aria-label={label}
      title={label}
    >
      <CaretLeftIcon size={26} weight="bold" aria-hidden="true" />
    </Link>
  );
}

/** Small cream chip link on a ledge (filters, "see all"). */
export function ChipLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-cream pr-3 pl-4 text-body-sm font-semibold whitespace-nowrap text-ink press-card [--depth:3px]",
        className,
      )}
      {...props}
    />
  );
}

/** A section heading as a pill in the house ink with cream text (needs houseVars on an ancestor), so it stands apart from the body copy. */
export function SectionTitle({ className, ...props }: ComponentProps<"h2">) {
  return (
    <h2
      className={cn(
        "w-fit self-start justify-self-start rounded-full bg-(--house-ink) px-5 py-2 text-title text-cream md:text-heading",
        className,
      )}
      {...props}
    />
  );
}

/** A filter chip. aria-pressed marks the one that is on. */
export const chipButton =
  "inline-flex min-h-11 items-center rounded-full bg-paper-soft px-4 text-body-sm font-semibold text-ink-soft hover:bg-cream aria-pressed:bg-sun aria-pressed:text-sun-ink";
