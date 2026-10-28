import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { CaretDownIcon, CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";

// The one set of admin pieces. Server-safe (no "use client"), so pages and client forms share it.

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export const adminCard = "rounded-tile border border-line bg-cream p-4 md:p-5";

export const adminInput = cn(
  "min-h-11 w-full min-w-0 rounded-tile border border-line-strong bg-cream px-3 py-2 text-body-sm text-ink",
  "placeholder:text-ink-faint disabled:opacity-60",
  focus,
);

/**
 * A dropdown in the admin style: same height, border and focus as the text fields, the
 * browser's own arrow hidden and a caret drawn inside the right padding.
 */
export function AdminSelect({
  className,
  wrapperClassName,
  children,
  ...props
}: ComponentProps<"select"> & { wrapperClassName?: string }) {
  return (
    <span className={cn("relative block", wrapperClassName)}>
      <select {...props} className={cn(adminInput, "appearance-none pr-10", className)}>
        {children}
      </select>
      <CaretDownIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted"
      />
    </span>
  );
}

export const adminLabel = "grid content-start gap-1.5 text-body-sm font-semibold text-ink-soft";

export const adminHint = "text-caption font-normal text-ink-muted";

const buttonTones = {
  primary: "bg-ink text-cream hover:bg-ink-soft",
  secondary: "border border-line-strong bg-cream text-ink hover:bg-paper-soft",
  danger: "bg-danger-tint text-danger-ink hover:bg-danger hover:text-cream",
  /** Rare and destructive, kept out of the way: text until hovered. */
  quiet: "px-3 text-danger-ink hover:bg-danger-tint",
};

export function adminButton(tone: keyof typeof buttonTones = "primary") {
  return cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-body-sm font-semibold whitespace-nowrap",
    "disabled:cursor-not-allowed disabled:opacity-50",
    focus,
    buttonTones[tone],
  );
}

/** A list on wide screens. Phones get `MobileRows` instead: wrap the table in `wideOnly`. */
export const adminTable = cn(
  "w-full border-collapse text-left text-body-sm tabular-nums",
  "[&_th]:px-3 [&_th]:pb-2 [&_th]:text-caption [&_th]:font-semibold [&_th]:text-ink-muted",
  "[&_td]:px-3 [&_td]:py-3 [&_td]:align-middle [&_tbody_tr]:border-t [&_tbody_tr]:border-line",
);

export const wideOnly = "max-md:hidden";

/**
 * The phone version of a list: one compact row per item (title, a muted line of details, and
 * the number or state that matters on the right), so a screen shows eight items, not two.
 */
export function MobileRows({ children }: { children: ReactNode }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-tile border border-line bg-cream md:hidden">
      {children}
    </ul>
  );
}

export function MobileRow({
  href,
  media,
  title,
  meta,
  aside,
  below,
}: {
  href?: string;
  media?: ReactNode;
  title: ReactNode;
  meta?: (string | null | undefined | false)[];
  aside?: ReactNode;
  /** Controls under the row (a role menu, on/off buttons). */
  below?: ReactNode;
}) {
  const details = (meta ?? []).filter(Boolean).join(" · ");
  const body = (
    <>
      {media}
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="truncate text-body-sm font-semibold text-ink">{title}</span>
        {details ? <span className="truncate text-caption text-ink-muted">{details}</span> : null}
      </span>
      {aside ? (
        <span className="grid shrink-0 justify-items-end gap-1 text-body-sm tabular-nums">
          {aside}
        </span>
      ) : null}
      {href ? (
        <CaretRightIcon aria-hidden="true" className="size-4 shrink-0 text-ink-faint" />
      ) : null}
    </>
  );
  const row = "flex min-h-16 items-center gap-3 px-4 py-3";
  return (
    <li>
      {href ? (
        <Link
          href={href}
          className={cn(
            row,
            "hover:bg-paper-soft active:bg-paper-soft",
            focus,
            "focus-visible:-outline-offset-2",
          )}
        >
          {body}
        </Link>
      ) : (
        <div className={row}>{body}</div>
      )}
      {below ? <div className="px-4 pb-3">{below}</div> : null}
    </li>
  );
}

/** A square thumbnail for list rows, or a quiet blank tile. */
export function Thumb({ src, size = "md" }: { src: string | null; size?: "sm" | "md" }) {
  const box = size === "sm" ? "size-10" : "size-12";
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      className={cn(box, "shrink-0 rounded-tile bg-paper-soft object-cover")}
    />
  ) : (
    <span aria-hidden="true" className={cn(box, "shrink-0 rounded-tile bg-paper-soft")} />
  );
}

export function AdminHeader({
  title,
  description,
  action,
  back,
  badge,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  /** Where the page sits (a detail page): a small link above the title. */
  back?: { href: string; label: string };
  /** A state that belongs with the title (an order's status). */
  badge?: ReactNode;
}) {
  return (
    <header className="grid gap-2">
      {back ? (
        <Link
          href={back.href}
          className={cn(
            "-ml-1 flex min-h-9 w-fit items-center gap-1 rounded-tile px-1 text-body-sm text-ink-muted hover:text-ink",
            focus,
          )}
        >
          <CaretLeftIcon aria-hidden="true" /> {back.label}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="grid min-w-0 gap-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-title font-bold text-balance md:text-heading">{title}</h1>
            {badge}
          </div>
          {description ? <p className="text-body-sm text-ink-muted">{description}</p> : null}
        </div>
        {action ? <div className="ml-auto">{action}</div> : null}
      </div>
    </header>
  );
}

const badgeTones = {
  neutral: "bg-paper-soft text-ink-soft",
  green: "bg-clover text-green-ink",
  amber: "bg-dandelion text-amber-ink",
  blue: "bg-forget text-blue-ink",
  danger: "bg-danger-tint text-danger-ink",
};
export type BadgeTone = keyof typeof badgeTones;

export function StatusBadge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-caption font-semibold whitespace-nowrap",
        badgeTones[tone],
      )}
    >
      {children}
    </span>
  );
}

/** A one-line result under a form or at the top of a page. */
export function Notice({ tone, children }: { tone: "ok" | "error"; children: ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-tile px-3 py-2 text-body-sm",
        tone === "ok" ? "bg-clover text-green-ink" : "bg-danger-tint text-danger-ink",
      )}
    >
      {children}
    </p>
  );
}

/** The result of the last save: an error, or a short "saved" line. */
export function FormNotice({
  state,
}: {
  state: { ok?: boolean; error?: string; message?: string };
}) {
  if (state.error) return <Notice tone="error">{state.error}</Notice>;
  if (state.ok && state.message) return <Notice tone="ok">{state.message}</Notice>;
  return null;
}

/** "ก่อนหน้า / หน้า 2 จาก 5 / ถัดไป" for a list read one page at a time. */
export function AdminPager({
  page,
  pages,
  path,
  params = {},
}: {
  page: number;
  pages: number;
  /** The list address and its other filters; the pager adds ?page=. */
  path: string;
  params?: Record<string, string>;
}) {
  const href = (n: number) => listHref(path, { ...params, page: n });
  if (pages <= 1) return null;
  const link = cn(adminButton("secondary"), "px-3");
  return (
    <nav aria-label="หน้า" className="flex items-center justify-center gap-3 text-body-sm">
      {page > 1 ? (
        <Link href={href(page - 1)} className={link}>
          <CaretLeftIcon aria-hidden="true" /> ก่อนหน้า
        </Link>
      ) : null}
      <span className="text-ink-muted">
        หน้า {page} จาก {pages}
      </span>
      {page < pages ? (
        <Link href={href(page + 1)} className={link}>
          ถัดไป <CaretRightIcon aria-hidden="true" />
        </Link>
      ) : null}
    </nav>
  );
}

/** A page number from the URL: 1 and up, anything else is 1. */
export function pageParam(raw: string | string[] | undefined): number {
  const n = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isInteger(n) && n > 0 ? n : 1;
}

/** One value of a search param. */
export function textParam(raw: string | string[] | undefined): string {
  return (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
}

/** A row of links that filter a list; the current one is filled. */
export function FilterTabs({
  label,
  items,
  current,
}: {
  label: string;
  items: readonly { value: string; label: string; href: string; count?: number }[];
  current: string;
}) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.value} className="shrink-0">
            <Link
              href={item.href}
              aria-current={item.value === current ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full px-4 text-body-sm font-semibold",
                item.value === current
                  ? "bg-ink text-cream"
                  : "border border-line-strong bg-cream text-ink-soft hover:bg-paper-soft",
                focus,
              )}
            >
              {item.label}
              {item.count !== undefined ? (
                <>
                  {" "}
                  <span
                    className={cn(
                      "ml-1.5 tabular-nums",
                      item.value === current ? "text-cream/70" : "text-ink-muted",
                    )}
                  >
                    {item.count}
                  </span>
                </>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** A search box that reloads the list with ?q=, keeping the other filters. */
export function SearchBox({
  label,
  defaultValue,
  keep = {},
  clearHref,
}: {
  label: string;
  defaultValue: string;
  keep?: Record<string, string>;
  /** The list without the search; shown as "ล้างการค้นหา" while a search is on. */
  clearHref?: string;
}) {
  return (
    <form role="search" className="flex flex-wrap items-center gap-2">
      {Object.entries(keep).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <input
        type="search"
        name="q"
        aria-label={label}
        placeholder={label}
        defaultValue={defaultValue}
        className={cn(adminInput, "max-w-[360px] flex-1 basis-40")}
      />
      <button type="submit" className={adminButton("secondary")}>
        ค้นหา
      </button>
      {defaultValue && clearHref ? (
        <Link
          href={clearHref}
          className={cn(
            "inline-flex min-h-11 items-center rounded-tile px-2 text-body-sm text-ink-muted underline-offset-2 hover:text-ink hover:underline",
            focus,
          )}
        >
          ล้างการค้นหา
        </Link>
      ) : null}
    </form>
  );
}

/** Builds "/admin/x?a=1&b=2" from the values that are set. */
export function listHref(path: string, params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "" || (key === "page" && value === 1)) continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

export function EmptyRows({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className={cn(adminCard, "grid justify-items-center gap-2 py-8 text-center")}>
      <p className="text-body-sm text-ink-muted">{children}</p>
      {action}
    </div>
  );
}

/** "Nothing matches "…"", with a link back to the whole list. */
export function NoMatches({ what, q, clearHref }: { what: string; q: string; clearHref: string }) {
  return (
    <EmptyRows
      action={
        <Link href={clearHref} className={cn(adminButton("secondary"), "min-h-10")}>
          ล้างการค้นหา
        </Link>
      }
    >
      ไม่พบ{what}ที่ตรงกับ “{q}”
    </EmptyRows>
  );
}

/** The page for a product, post or order that is not there (deleted, or a wrong link). */
export function NotFoundPanel({
  title,
  back,
}: {
  title: string;
  back: { href: string; label: string };
}) {
  return (
    <>
      <AdminHeader title={title} back={back} />
      <EmptyRows
        action={
          <Link href={back.href} className={adminButton("secondary")}>
            ไปที่{back.label}
          </Link>
        }
      >
        อาจถูกลบไปแล้ว หรือลิงก์ไม่ถูกต้อง
      </EmptyRows>
    </>
  );
}

/** A long form on wide screens: the content on the left, a panel of settings and Save on the right. */
export const editorGrid = "grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start";
export const editorSide = "grid gap-4 lg:sticky lg:top-6";
export const editorSection = cn(adminCard, "grid gap-4");
export const sectionTitle = "text-body font-bold text-ink";

/**
 * Save on phones: a bar that stays above the tab bar while the long form scrolls under it.
 * Wide screens save from the side panel instead.
 */
export function SaveBar({ children, notice }: { children: ReactNode; notice?: ReactNode }) {
  return (
    <div className="sticky bottom-[calc(76px+env(safe-area-inset-bottom))] z-30 grid gap-2 rounded-card-sm border border-line bg-cream p-3 shadow-card lg:hidden">
      <div className="flex flex-wrap items-center gap-3">{children}</div>
      {notice}
    </div>
  );
}

/** Save on wide screens, at the top of the side panel. */
export function SavePanel({ children, notice }: { children: ReactNode; notice?: ReactNode }) {
  return (
    <div className={cn(adminCard, "grid gap-3 max-lg:hidden")}>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
      {notice}
    </div>
  );
}
