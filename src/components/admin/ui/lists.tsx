import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";
import { adminButton, adminInput, focus } from "./base";

/** A list on wide screens. Phones get `MobileRows` instead: wrap the table in `tableCard`. */
export const adminTable = cn(
  "w-full caption-bottom border-collapse text-left text-sm tabular-nums",
  "[&_thead_tr]:border-b [&_thead]:bg-muted/50",
  "[&_th]:h-10 [&_th]:px-3 [&_th]:text-left [&_th]:align-middle [&_th]:font-medium [&_th]:whitespace-nowrap [&_th]:text-muted-foreground",
  "[&_td]:px-3 [&_td]:py-2.5 [&_td]:align-middle",
  "[&_tbody_tr]:border-b [&_tbody_tr:last-child]:border-0 [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-muted/40",
);

export const wideOnly = "max-md:hidden";

/** The frame around an `adminTable`: a bordered card the table fills edge to edge, wide screens only. */
export const tableCard = cn("overflow-hidden rounded-xl border bg-card shadow-xs", wideOnly);

/**
 * The phone version of a list: one compact row per item (title, a muted line of details, and
 * the number or state that matters on the right), so a screen shows eight items, not two.
 */
export function MobileRows({ children }: { children: ReactNode }) {
  return (
    <ul className="divide-y divide-border rounded-lg border border-border bg-card md:hidden">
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
        <span className="truncate text-sm font-semibold text-foreground">{title}</span>
        {details ? <span className="truncate text-xs text-muted-foreground">{details}</span> : null}
      </span>
      {aside ? (
        <span className="grid shrink-0 justify-items-end gap-1 text-sm tabular-nums">{aside}</span>
      ) : null}
      {href ? (
        <CaretRightIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground/70" />
      ) : null}
    </>
  );
  const row = "flex min-h-16 items-center gap-3 px-4 py-3";
  return (
    // Rounded ends instead of a clipping list, so floating panels can leave the row.
    <li className="first:[&>a]:rounded-t-tile last:[&>a]:rounded-b-tile">
      {href ? (
        <Link
          href={href}
          className={cn(
            row,
            "hover:bg-muted active:bg-muted",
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
  // next/image: a plain img would download the full original (about 450 kB) from Storage
  // for a 48px tile on every visit.
  return src ? (
    <Image
      src={src}
      alt=""
      width={48}
      height={48}
      className={cn(box, "shrink-0 rounded-lg bg-muted object-cover")}
    />
  ) : (
    <span aria-hidden="true" className={cn(box, "shrink-0 rounded-lg bg-muted")} />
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
    <nav aria-label="หน้า" className="flex items-center justify-center gap-3 text-sm">
      {page > 1 ? (
        <Link href={href(page - 1)} className={link}>
          <CaretLeftIcon aria-hidden="true" /> ก่อนหน้า
        </Link>
      ) : null}
      <span className="text-muted-foreground">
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
      <ul className="inline-flex max-w-full flex-wrap gap-0.5 rounded-lg bg-muted p-[3px]">
        {items.map((item) => (
          <li key={item.value} className="shrink-0">
            <Link
              href={item.href}
              aria-current={item.value === current ? "page" : undefined}
              className={cn(
                "inline-flex h-8 items-center rounded-md px-3 text-sm font-medium",
                item.value === current
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
                focus,
              )}
            >
              {item.label}
              {item.count !== undefined ? (
                <>
                  {" "}
                  <span className="ml-1.5 text-muted-foreground tabular-nums">{item.count}</span>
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
            "inline-flex h-9 items-center rounded-lg px-2 text-sm text-muted-foreground underline-offset-2 hover:text-foreground hover:underline",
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
