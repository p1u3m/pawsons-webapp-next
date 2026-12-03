import Image from "next/image";
import Link from "next/link";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { CaretRightIcon } from "@phosphor-icons/react/dist/ssr";
import { FINCH_THEMES, HOUSE_THEMES, type HouseId } from "@/components/finch/finch-shared";
import { houseVars } from "@/components/tiles";
import { getCharacter, type House } from "@/lib/data";
import { cn } from "@/lib/utils";

/**
 * The Pawsons UI kit: chunky, friendly pieces that stand on a solid ledge and sink when pressed.
 * Not a client file, so server pages may import the class strings and components.
 *
 * Colours follow the site theme that SiteShell sets: --finch-bar is the strong colour of the
 * section or house (white text on it passes 4.5:1), and "sun" is mapped to it. To show one
 * house's colours inside another page (as the kit page does), wrap the piece in themeVars(house).
 */

/** The theme variables of one house, or of the main pages without a house. */
export function themeVars(house?: HouseId | null): CSSProperties {
  const bar = house ? HOUSE_THEMES[house].bar : FINCH_THEMES.home.bar;
  return {
    "--finch-bar": bar,
    "--color-sun": bar,
    "--color-sun-ink": "#ffffff",
  } as CSSProperties;
}

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/* Buttons ------------------------------------------------------------------------------------ */

const buttonBase = cn(
  "inline-flex items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap",
  focus,
);

const buttonSizes = {
  lg: "min-h-14 w-full px-6 text-lead",
  md: "min-h-12 px-6 text-body",
  sm: "min-h-11 px-4 text-body-sm",
};

const buttonTones = {
  /** The one main action of a view, in the theme colour on a darker ledge of the same colour. */
  primary:
    "press bg-(--finch-bar) text-white [--depth:4px] [--ledge:color-mix(in_srgb,var(--finch-bar)_60%,black)]",
  /** Second choice, or the action on a coloured banner. */
  white: "press bg-white text-ink [--depth:4px] [--ledge:rgb(0_0_0/0.12)]",
  /** Quiet second choice on a white page: outlined, accent text. */
  outline:
    "press border-2 border-line-strong bg-white text-(--finch-bar) [--depth:4px] [--ledge:var(--color-line-strong)]",
  /** Text only (login, skip). */
  ghost: "text-ink-muted hover:text-ink",
};

export type KitButtonTone = keyof typeof buttonTones;

/** Button classes for <Link>, <a> and <button>: <Link className={kitButton()} href="/quiz">. */
export function kitButton({
  tone = "primary",
  size = "md",
}: { tone?: KitButtonTone; size?: keyof typeof buttonSizes } = {}) {
  return cn(buttonBase, buttonSizes[size], buttonTones[tone]);
}

/* Cards -------------------------------------------------------------------------------------- */

const cardSurface = "rounded-(--finch-r-card) bg-white text-ink";

/** A menu entry: a picture and a name. `stacked` puts the picture above the name. */
export function MenuCard({
  href,
  icon,
  title,
  hint,
  stacked,
  className,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  hint?: string;
  stacked?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        cardSurface,
        "press-card flex min-h-20 items-center gap-3 p-4 [--ledge:rgb(0_0_0/0.08)]",
        stacked && "flex-col justify-center gap-2 py-5 text-center",
        focus,
        className,
      )}
    >
      <span aria-hidden className="grid shrink-0 place-items-center">
        {icon}
      </span>
      <span className="grid gap-0.5">
        <span className="text-body font-bold">{title}</span>
        {hint ? <span className="text-body-sm text-ink-muted">{hint}</span> : null}
      </span>
    </Link>
  );
}

/**
 * A banner that invites one action, with a character peeking in from the right. Solid theme colour
 * with white text by default; `pattern` puts it on the house pattern (pale band, dark text) as on
 * the character and house pages. Pair a pattern banner with a primary button, a solid one with white.
 */
export function BannerCard({
  eyebrow,
  title,
  text,
  action,
  art,
  pattern,
  titleId,
  bigArt = false,
  className,
}: {
  eyebrow?: string;
  title: string;
  /** An id for the title, which then names the banner as a region for screen readers. */
  titleId?: string;
  text?: string;
  action?: ReactNode;
  art?: ReactNode;
  /** Show this house's pattern instead of the solid colour. */
  pattern?: House;
  /** A banner with no line of text: the character stays large on a narrow banner too, beside the title. */
  bigArt?: boolean;
  className?: string;
}) {
  return (
    <section
      aria-labelledby={titleId}
      style={pattern ? houseVars(pattern) : undefined}
      className={cn(
        // A container: the layout follows the banner's own width, not the screen's, so it also
        // fits inside a narrow card.
        "@container relative isolate overflow-hidden rounded-(--finch-r-card)",
        pattern ? "pattern-tile text-ink" : "bg-(--finch-bar) text-white",
        className,
      )}
    >
      {/* The character stands in the bottom right corner, cut by the edge. Wide: large, with the
          text kept clear of it. Narrow (a phone, the menu): smaller, beside the button and under
          the text, so the text keeps the full width. */}
      <div className={cn("p-5", art && (bigArt ? "pr-32" : "@sm:pr-32"), art && "@2xl:pr-44")}>
        {eyebrow ? (
          <p
            className={cn(
              "text-caption font-bold tracking-wide uppercase",
              pattern ? "text-(--house-ink)" : "text-white",
            )}
          >
            {eyebrow}
          </p>
        ) : null}
        <h3
          id={titleId}
          className={cn(
            "text-lead leading-tight font-bold text-balance @sm:text-title",
            pattern ? "text-ink" : "text-white",
          )}
        >
          {title}
        </h3>
        {text ? (
          <p className={cn("mt-1 text-body-sm", pattern ? "text-ink-muted" : "text-white")}>
            {text}
          </p>
        ) : null}
        {action ? <div className="mt-4">{action}</div> : null}
      </div>
      {art ? (
        <div
          aria-hidden
          className={cn(
            "absolute -right-2 -bottom-3 -z-10 w-22 @sm:-right-3 @sm:-bottom-4 @sm:w-32 @2xl:w-44",
            bigArt && "-right-3 -bottom-4 w-32",
          )}
        >
          {art}
        </div>
      ) : null}
    </section>
  );
}

/** One number and what it counts (streak, Coin, books), with an optional corner tag. */
export function StatCard({
  icon,
  value,
  label,
  tag,
}: {
  icon: ReactNode;
  value: ReactNode;
  label: string;
  tag?: string;
}) {
  return (
    <div className="relative flex items-center gap-3 rounded-(--finch-r-tile) border-2 border-line-strong bg-white p-4">
      {tag ? (
        <span className="absolute -top-3 right-3 rounded-lg bg-(--finch-bar) px-2 py-0.5 text-caption font-bold text-white">
          {tag}
        </span>
      ) : null}
      <span aria-hidden className="grid shrink-0 place-items-center">
        {icon}
      </span>
      <span className="grid">
        <span className="text-title leading-tight font-bold text-ink">{value}</span>
        <span className="text-body-sm text-ink-muted">{label}</span>
      </span>
    </div>
  );
}

/** A white group of rows that each lead somewhere. */
export function ListGroup({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul className={cn(cardSurface, "divide-y divide-line overflow-hidden", className)} {...props} />
  );
}

export function ListRow({
  href,
  icon,
  title,
  hint,
}: {
  href: string;
  icon?: ReactNode;
  title: string;
  hint?: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className={cn(
          "flex min-h-16 items-center gap-4 px-5 py-3 hover:bg-paper-soft",
          "focus-visible:bg-paper-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink",
        )}
      >
        {icon ? (
          <span aria-hidden className="grid shrink-0 place-items-center">
            {icon}
          </span>
        ) : null}
        <span className="grid min-w-0 flex-1">
          <span className="text-body font-bold text-ink">{title}</span>
          {hint ? <span className="text-body-sm text-ink-muted">{hint}</span> : null}
        </span>
        <CaretRightIcon aria-hidden weight="bold" className="size-5 shrink-0 text-ink-faint" />
      </Link>
    </li>
  );
}

/** The soft rounded square behind an emoji or icon in a row. */
export const iconBubble = "grid size-12 shrink-0 place-items-center rounded-2xl bg-paper-soft";

/* Progress, badges, labels ------------------------------------------------------------------- */

/** Progress towards a goal, with the count written on the bar ("3 / 15"). */
export function ProgressBar({
  value,
  max,
  label,
  className,
}: {
  value: number;
  max: number;
  /** What is being counted, for screen readers. */
  label: string;
  className?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("relative h-8 overflow-hidden rounded-full bg-white", className)}
    >
      <span
        className="block h-full rounded-full bg-amber"
        style={{ width: `max(2rem, ${pct}%)` }}
      />
      <span className="absolute inset-0 grid place-items-center text-body-sm font-bold text-ink">
        {value} / {max}
      </span>
    </div>
  );
}

/** A red count on the corner of an icon or a tab (new items, unread). */
export function WithBadge({ count, children }: { count: number; children: ReactNode }) {
  return (
    <span className="relative inline-grid">
      {children}
      {count > 0 ? (
        <span className="absolute -top-1.5 -right-2 grid h-6 min-w-6 place-items-center rounded-full bg-danger px-1.5 text-caption font-bold text-white ring-2 ring-white">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </span>
  );
}

/** A ribbon title over a book or a dialog. */
export function Ribbon({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex min-h-11 items-center rounded-full border-4 border-white bg-(--finch-bar) px-6 text-lead font-bold text-white shadow-[0_3px_0_rgb(0_0_0/0.15)]">
      {children}
    </span>
  );
}

/** A strip of tape with a name on it (the title of a bag or a box). */
export function TapeLabel({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block -rotate-1 bg-sun px-6 py-2 text-title font-bold text-sun-ink outline-2 -outline-offset-6 outline-sun-ink/35 outline-dashed">
      {children}
    </span>
  );
}

/** A small rounded tag (type code, category). `accent` fills it with the house colour. */
export function Tag({ children, accent }: { children: ReactNode; accent?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex min-h-7 items-center rounded-full px-3 text-caption font-bold",
        accent ? "bg-(--finch-bar) text-white" : "bg-paper-soft text-ink",
      )}
    >
      {children}
    </span>
  );
}

/* Celebration -------------------------------------------------------------------------------- */

/**
 * A moment worth a cheer (quiz result, new item, streak): the character, one big line, one action,
 * on the house pattern as on the character and house pages. Pair it with a primary button.
 */
export function Celebration({
  house,
  art,
  big,
  title,
  text,
  action,
}: {
  house: House;
  art: ReactNode;
  big?: ReactNode;
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <section
      style={houseVars(house)}
      className="pattern-tile grid justify-items-center gap-2 overflow-hidden rounded-(--finch-r-card) px-6 pt-10 pb-6 text-center"
    >
      <div aria-hidden className="grid w-40 place-items-center">
        {art}
      </div>
      {big ? <p className="text-[72px] leading-none font-black text-(--house-ink)">{big}</p> : null}
      <h3 className="text-heading leading-tight font-bold text-ink">{title}</h3>
      {text ? <p className="max-w-sm text-body text-ink-muted">{text}</p> : null}
      {action ? <div className="mt-4 w-full max-w-sm">{action}</div> : null}
    </section>
  );
}

/** A character standing still: its own PNG (public/characters/), sharper than a chibi frame. */
export function ChibiStill({
  type,
  size,
  className,
}: {
  type: string;
  size: number;
  className?: string;
}) {
  const character = getCharacter(type);
  if (!character) return null;
  return (
    <Image
      src={character.image}
      width={size}
      height={size}
      alt=""
      className={cn("object-contain", className)}
    />
  );
}

/* Forms -------------------------------------------------------------------------------------- */

/** A text, search or code input: a white pill whose border takes the theme colour on focus. */
export const kitField =
  "min-h-12 w-full rounded-full border-2 border-line-strong bg-white px-5 text-body text-ink placeholder:text-ink-faint focus-visible:border-(--finch-bar) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-invalid:border-danger [&::-webkit-search-cancel-button]:hidden";

/** A checkbox or radio in the theme colour. */
export const kitCheck = "size-6 shrink-0 accent-(--finch-bar)";

/** A labelled field with a hint below it, or an error in its place. */
export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="px-1 text-body-sm font-bold text-ink">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="px-1 text-body-sm font-semibold text-danger-ink">
          {error}
        </span>
      ) : hint ? (
        <span className="px-1 text-body-sm text-ink-muted">{hint}</span>
      ) : null}
    </label>
  );
}

/* Feedback ----------------------------------------------------------------------------------- */

const noticeTone = {
  info: "bg-forget text-blue-ink",
  success: "bg-clover text-green-ink",
  warning: "bg-dandelion text-amber-ink",
  danger: "bg-danger-tint text-danger-ink",
};

/**
 * A short message in a tinted box (free shipping, sold out, code not valid). Set `announce` when it
 * appears after something the visitor did, so screen readers read it out (danger interrupts).
 */
export function Notice({
  tone = "info",
  icon,
  announce,
  children,
}: {
  tone?: keyof typeof noticeTone;
  icon?: ReactNode;
  announce?: boolean;
  children: ReactNode;
}) {
  return (
    <p
      role={announce ? (tone === "danger" ? "alert" : "status") : undefined}
      className={cn(
        "flex items-center gap-3 rounded-(--finch-r-tile) px-4 py-3 text-body-sm font-semibold",
        noticeTone[tone],
      )}
    >
      {icon ? (
        <span aria-hidden className="grid shrink-0 place-items-center">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </p>
  );
}
