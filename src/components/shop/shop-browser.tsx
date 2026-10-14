"use client";

import { useState } from "react";
import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { LoadMore } from "@/components/load-more";
import { chipButton } from "@/components/paper-ui";
import { pillButton } from "@/components/pill-button";
import { SelectField } from "@/components/select-field";
import { ProductCard } from "@/components/shop/product-card";
import { kindLabel } from "@/lib/shop/kinds";
import { matchesQuery } from "@/lib/shop/search";
import { SORT_OPTIONS, sortProducts, type SortKey } from "@/lib/shop/sort";
import type { ProductRow } from "@/lib/shop/types";
import { usePaged } from "@/lib/use-paged";

const ALL = "all";

/** The product list with a search box and chips for each kind. All products arrive from the server; they only hide some. */
export function ShopBrowser({ products }: { products: ProductRow[] }) {
  const [kind, setKind] = useState(ALL);
  const [query, setQuery] = useState("");
  const kinds = [...new Set(products.map((p) => p.kind))];
  const [sort, setSort] = useState<SortKey>("shelf");
  const shown = sortProducts(
    products.filter((p) => (kind === ALL || p.kind === kind) && matchesQuery(p, query)),
    sort,
  );
  const paged = usePaged(shown, `${kind}|${query.trim().toLowerCase()}|${sort}`);

  return (
    <>
      <div className="grid gap-3">
        <div className="relative max-w-md">
          <MagnifyingGlassIcon
            size={20}
            weight="bold"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="search"
            aria-label="ค้นหาสินค้า"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
            placeholder="ค้นหา เช่น INFP, โปสการ์ด"
            className="min-h-12 w-full rounded-full border border-ink/10 bg-paper pr-12 pl-11 text-body text-ink placeholder:text-ink-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              aria-label="ล้างคำค้น"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-1 grid size-11 -translate-y-1/2 place-items-center rounded-full text-ink-muted hover:text-ink"
            >
              <XIcon size={18} weight="bold" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        {/* One kind needs no filter. */}
        {kinds.length > 1 ? (
          <div role="group" aria-label="กรองตามชนิด" className="flex flex-wrap gap-2 max-md:hidden">
            {[ALL, ...kinds].map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={kind === k}
                onClick={() => setKind(k)}
                className={chipButton}
              >
                {k === ALL ? "ทั้งหมด" : kindLabel(k)}
              </button>
            ))}
          </div>
        ) : null}
        <div className="grid grid-cols-2 items-end gap-3 md:flex md:items-center md:justify-between md:gap-4">
          <p role="status" className="col-span-2 text-body-sm text-ink-muted md:col-span-1">
            {shown.length} รายการ
          </p>
          <div className="contents md:flex md:items-center md:gap-4">
            {/* The chips above are for wide screens; a phone gets one menu instead of rows of chips. */}
            {kinds.length > 1 ? (
              <div className="min-w-0 md:hidden">
                <SelectField
                  stacked
                  label="หมวด"
                  value={kind}
                  options={[
                    { key: ALL, label: "ทั้งหมด" },
                    ...kinds.map((k) => ({ key: k, label: kindLabel(k) })),
                  ]}
                  onChange={setKind}
                />
              </div>
            ) : null}
            <div className="min-w-0">
              <SelectField
                stacked
                label="เรียงตาม"
                value={sort}
                options={SORT_OPTIONS}
                onChange={setSort}
              />
            </div>
          </div>
        </div>
      </div>
      {shown.length === 0 ? (
        <div className="grid justify-items-center gap-4 py-12 text-center">
          <p className="text-body">ไม่พบสินค้าที่ค้นหา ลองคำอื่นหรือล้างตัวกรองดูนะ</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setKind(ALL);
            }}
            className={pillButton({ variant: "secondary" })}
          >
            ล้างการค้นหา
          </button>
        </div>
      ) : null}
      <ul ref={paged.listRef} className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {paged.visible.map((product) => (
          <li key={product.slug} className="min-w-0">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
      <LoadMore
        count={paged.count}
        total={paged.total}
        noun="รายการ"
        hasMore={paged.hasMore}
        onMore={paged.more}
      />
    </>
  );
}
