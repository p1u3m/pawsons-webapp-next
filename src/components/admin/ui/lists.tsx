import type { ReactNode } from "react";
import Link from "next/link";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";
import { adminButton, adminInput, focus } from "./base";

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
    <ul className="divide-y divide-line rounded-tile border border-line bg-cream md:hidden">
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
    // Rounded ends instead of a clipping list, so floating panels can leave the row.
    <li className="first:[&>a]:rounded-t-tile last:[&>a]:rounded-b-tile">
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
