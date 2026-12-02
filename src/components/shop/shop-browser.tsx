"use client";

import { useState } from "react";
import { MagnifyingGlassIcon, SquaresFourIcon, XIcon } from "@phosphor-icons/react";
import { LoadMore } from "@/components/load-more";
import { kitButton, kitField } from "@/components/kit/kit";
import { SortButton } from "@/components/kit/sort-button";
import { ProductCard } from "@/components/shop/product-card";
import { kindLabel } from "@/lib/shop/kinds";
import { matchesQuery } from "@/lib/shop/search";
import { SORT_OPTIONS, sortProducts, type SortKey } from "@/lib/shop/sort";
import type { ProductRow } from "@/lib/shop/types";
import { usePaged } from "@/lib/use-paged";
import { cn } from "@/lib/utils";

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
            className={cn(kitField, "pr-12 pl-11")}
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
        {/* Two pills, the same on every screen: a sheet from the bottom on a phone, a menu under
            the pill on a computer. One kind needs no category pill. */}
        <div className="flex flex-wrap items-center gap-2">
          {kinds.length > 1 ? (
            <SortButton
              title="หมวด"
              prefix="หมวด:"
              icon={
                <SquaresFourIcon
                  size={18}
                  weight="fill"
                  aria-hidden
                  className="shrink-0 text-(--finch-bar)"
                />
              }
              value={kind}
              options={[
                { key: ALL, label: "ทั้งหมด" },
                ...kinds.map((k) => ({ key: k, label: kindLabel(k) })),
              ]}
              onChange={setKind}
            />
          ) : null}
          <SortButton value={sort} options={SORT_OPTIONS} onChange={setSort} />
          <p role="status" className="ml-auto px-1 text-body-sm text-ink-muted">
            {shown.length} รายการ
          </p>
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
            className={kitButton({ tone: "outline" })}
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
