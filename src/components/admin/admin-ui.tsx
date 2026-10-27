import type { ReactNode } from "react";
import Link from "next/link";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";

// The one set of admin pieces. Server-safe (no "use client"), so pages and client forms share it.

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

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
};

export function adminButton(tone: keyof typeof buttonTones = "primary") {
  return cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-body-sm font-semibold whitespace-nowrap",
    "disabled:cursor-not-allowed disabled:opacity-50",
    focus,
    buttonTones[tone],
  );
}

/** Rows of a list: a table on wide screens, stacked cards on phones (each cell carries data-label). */
export const adminTable = cn(
  "w-full border-collapse text-left text-body-sm",
  "[&_th]:px-3 [&_th]:py-2 [&_th]:text-caption [&_th]:font-semibold [&_th]:text-ink-muted",
  "[&_td]:px-3 [&_td]:py-3 [&_td]:align-middle [&_tbody_tr]:border-t [&_tbody_tr]:border-line",
  "max-md:[&_thead]:hidden max-md:[&_tbody_tr]:grid max-md:[&_tbody_tr]:gap-1 max-md:[&_tbody_tr]:py-3",
  "max-md:[&_td]:flex max-md:[&_td]:justify-between max-md:[&_td]:gap-3 max-md:[&_td]:p-0",
  "max-md:[&_td[data-label]]:before:text-ink-muted max-md:[&_td[data-label]]:before:content-[attr(data-label)]",
);

export function AdminHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="grid gap-1">
        <h1 className="text-title font-bold md:text-heading">{title}</h1>
        {description ? <p className="text-body-sm text-ink-muted">{description}</p> : null}
      </div>
      {action}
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
  items: readonly { value: string; label: string; href: string }[];
  current: string;
}) {
  return (
    <nav aria-label={label}>
      <ul className="flex gap-2 overflow-x-auto pb-1">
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
}: {
  label: string;
  defaultValue: string;
  keep?: Record<string, string>;
}) {
  return (
    <form role="search" className="flex gap-2">
      {Object.entries(keep).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <input
        type="search"
        name="q"
        aria-label={label}
        placeholder={label}
        defaultValue={defaultValue}
        className={cn(adminInput, "max-w-[360px]")}
      />
      <button type="submit" className={adminButton("secondary")}>
        ค้นหา
      </button>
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

export function EmptyRows({ children }: { children: ReactNode }) {
  return <p className={cn(adminCard, "text-center text-body-sm text-ink-muted")}>{children}</p>;
}
