import type { ComponentProps, ReactNode } from "react";
import { FluentEmoji, type FluentEmojiName } from "@/components/finch/fluent-emoji";
import { cn } from "@/lib/utils";

/**
 * The one page frame for every public page: the same column, the same space under the navbar
 * and the same rhythm between blocks. `narrow` is for reading and forms (account, cart, orders).
 */
export function Page({
  width = "wide",
  className,
  ...props
}: ComponentProps<"div"> & { width?: "wide" | "narrow" }) {
  return (
    <div
      className={cn(
        "wrap page-top grid grid-cols-1 content-start gap-8 pb-16 md:gap-12 md:pb-20",
        width === "narrow" && "max-w-2xl",
        className,
      )}
      {...props}
    />
  );
}

/** The small label above a page title: which part of the site this is. */
export function Eyebrow({ emoji, children }: { emoji?: FluentEmojiName; children: ReactNode }) {
  return (
    <p className="mb-1 inline-flex min-h-9 items-center gap-2 rounded-full bg-white/70 py-1.5 pr-4 pl-3 text-body-sm font-bold text-(--finch-bar)">
      {emoji ? <FluentEmoji name={emoji} size={20} outline={false} /> : null}
      {children}
    </p>
  );
}

/** The h1 size every page title uses. */
export const pageTitle =
  "text-[clamp(30px,4vw,44px)] leading-[1.15] font-bold tracking-tight text-balance text-ink";

/**
 * The top of a page: a small label with an emoji, the title, one line under it, and the page's
 * own controls (filters, buttons) on the right on a computer, under the text on a phone.
 */
export function PageHeader({
  eyebrow,
  emoji,
  title,
  lead,
  actions,
  before,
  className,
}: {
  eyebrow?: ReactNode;
  emoji?: FluentEmojiName;
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  /** Above everything (a back button). */
  before?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "grid gap-x-8 gap-y-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end",
        className,
      )}
    >
      {before ? <div className="md:col-span-2">{before}</div> : null}
      <div className="grid min-w-0 justify-items-start gap-2">
        {eyebrow ? <Eyebrow emoji={emoji}>{eyebrow}</Eyebrow> : null}
        <h1 className={pageTitle}>{title}</h1>
        {lead ? <p className="max-w-[52ch] text-body text-ink-muted">{lead}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

/** A titled block inside a page, with an optional link or control at the right of the title. */
export function PageSection({
  title,
  titleId,
  hint,
  action,
  className,
  children,
  ...props
}: Omit<ComponentProps<"section">, "title"> & {
  title: ReactNode;
  titleId: string;
  hint?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section aria-labelledby={titleId} className={cn("grid gap-4 md:gap-5", className)} {...props}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div className="grid gap-0.5">
          <h2 id={titleId} className="text-title leading-tight font-bold text-ink md:text-[28px]">
            {title}
          </h2>
          {hint ? <p className="text-body-sm text-ink-muted">{hint}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/**
 * A row of chips or switches that scrolls sideways on a phone. It runs out to both screen edges
 * (so it reads as scrollable), but its first item starts on the page margin (the gutter of `wrap`:
 * 20px, 10px on tiny phones). From md it wraps like any row. Room above and below keeps the
 * ledges and the hover lift from being clipped.
 */
export const scrollRow = cn(
  "flex items-center gap-2 overflow-x-auto overscroll-x-contain py-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden *:shrink-0",
  "-mx-5 scroll-px-5 px-5 tiny:-mx-2.5 tiny:scroll-px-2.5 tiny:px-2.5",
  "md:mx-0 md:flex-wrap md:overflow-visible md:px-0",
);

/** A quiet "see all" link for the right side of a section title. */
export const sectionLink =
  "inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-body-sm font-bold text-(--finch-bar) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
