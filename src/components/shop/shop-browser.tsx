"use client";

import { useState } from "react";
import { MagnifyingGlassIcon, SquaresFourIcon, XIcon } from "@phosphor-icons/react";
import { LoadMore } from "@/components/load-more";
import { BannerCard, ChibiStill, kitButton, kitField } from "@/components/kit/kit";
import { SortButton } from "@/components/kit/sort-button";
import { ProductCard } from "@/components/shop/product-card";
import { characters, houses, type House } from "@/lib/data";
import { kindLabel } from "@/lib/shop/kinds";
import { matchesQuery } from "@/lib/shop/search";
import { sortOptions, sortProducts, type SortKey } from "@/lib/shop/sort";
import { useT } from "@/lib/i18n/client";
import type { ProductRow } from "@/lib/shop/types";
import { usePaged } from "@/lib/use-paged";
import { cn } from "@/lib/utils";

const ALL = "all";

const houseOf = (type: string | null) =>
  type ? characters.find((c) => c.type === type.toUpperCase())?.house : undefined;

/**
 * The house with the most products, and its friend with the most, for the banner.
 * Ties go to the first in the usual order, so the page shows the same banner on every visit.
 */
function featured(products: ProductRow[]) {
  const count = (type: string) =>
    products.filter((p) => p.character_type?.toUpperCase() === type).length;
  const ranked = houses
    .map((house) => ({
      house,
      total: products.filter((p) => houseOf(p.character_type) === house).length,
    }))
    .filter((h) => h.total > 0)
    .sort((a, b) => b.total - a.total);
  const top = ranked[0];
  if (!top) return null;
  const friend = characters
    .filter((c) => c.house === top.house)
    .sort((a, b) => count(b.type) - count(a.type))[0];
  return { house: top.house, friend };
}

/** The product list with a search box and chips for each kind. All products arrive from the server; they only hide some. */
export function ShopBrowser({ products }: { products: ProductRow[] }) {
  const [kind, setKind] = useState(ALL);
  const [query, setQuery] = useState("");
  const kinds = [...new Set(products.map((p) => p.kind))];
  const [sort, setSort] = useState<SortKey>("shelf");
  const [house, setHouse] = useState<House | null>(null);
  const feature = featured(products);
  const { lang, tr } = useT();
  const shown = sortProducts(
    products.filter(
      (p) =>
        (kind === ALL || p.kind === kind) &&
        (!house || houseOf(p.character_type) === house) &&
        matchesQuery(p, query),
    ),
    sort,
  );
  const paged = usePaged(shown, `${kind}|${house?.id ?? ""}|${query.trim().toLowerCase()}|${sort}`);

  return (
    <div className="grid grid-cols-1 gap-5">
      {/* One toolbar on a computer: search, the pills and the count. A phone stacks the search. */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full md:w-80">
          <MagnifyingGlassIcon
            size={20}
            weight="bold"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="search"
            aria-label={tr("ค้นหาสินค้า", "Search products")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
            placeholder={tr("ค้นหา เช่น INFP, โปสการ์ด", "Search, e.g. INFP, postcard")}
            className={cn(kitField, "pr-12 pl-11")}
          />
          {query ? (
            <button
              type="button"
              aria-label={tr("ล้างคำค้น", "Clear search")}
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-1 grid size-11 -translate-y-1/2 place-items-center rounded-full text-ink-muted hover:text-ink"
            >
              <XIcon size={18} weight="bold" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        {/* Two pills, the same on every screen: a sheet from the bottom on a phone, a menu under
            the pill on a computer. One kind needs no category pill. */}
        <div className="flex grow flex-wrap items-center gap-2">
          {kinds.length > 1 ? (
            <SortButton
              title={tr("หมวด", "Category")}
              prefix={tr("หมวด:", "Category:")}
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
                { key: ALL, label: tr("ทั้งหมด", "All") },
                ...kinds.map((k) => ({ key: k, label: kindLabel(k, lang) })),
              ]}
              onChange={setKind}
            />
          ) : null}
          <SortButton value={sort} options={sortOptions(tr)} onChange={setSort} />
          {house ? (
            <button
              type="button"
              onClick={() => setHouse(null)}
              aria-label={tr(
                `เลิกกรองบ้าน ${house.name}`,
                `Stop filtering by the ${house.name} house`,
              )}
              className={kitButton({ tone: "outline", size: "sm" })}
            >
              {lang === "en" ? (
                <span>{house.name} House</span>
              ) : (
                <>
                  บ้าน <span lang="en">{house.name}</span>
                </>
              )}
              <XIcon size={14} weight="bold" aria-hidden="true" />
            </button>
          ) : null}
          {/* Not shown: screen readers still hear how many products the search leaves. */}
          <p role="status" className="sr-only">
            {tr(
              `${shown.length} รายการ`,
              `${shown.length} ${shown.length === 1 ? "item" : "items"}`,
            )}
          </p>
        </div>
      </div>
      {feature ? (
        <BannerCard
          eyebrow={feature.house.name}
          title={tr(
            `ของจากบ้านของ ${feature.friend.name}`,
            `Things from ${feature.friend.name}'s house`,
          )}
          titleId="shop-house-banner"
          bigArt
          action={
            <button
              type="button"
              aria-pressed={house === feature.house}
              onClick={() => setHouse(house === feature.house ? null : feature.house)}
              className={kitButton({ tone: "white", size: "sm" })}
            >
              {house === feature.house
                ? tr("ดูของทุกบ้าน", "See every house")
                : tr("ดูของในบ้านนี้", "See this house")}
            </button>
          }
          art={<ChibiStill type={feature.friend.type} size={176} className="h-auto w-full" />}
        />
      ) : null}
      {shown.length === 0 ? (
        <div className="grid justify-items-center gap-4 py-12 text-center">
          <p className="text-body">
            {tr(
              "ไม่พบสินค้าที่ค้นหา ลองคำอื่นหรือล้างตัวกรองดูนะ",
              "Nothing matches. Try another word or clear the filters.",
            )}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setKind(ALL);
              setHouse(null);
            }}
            className={kitButton({ tone: "outline" })}
          >
            {tr("ล้างการค้นหา", "Clear search")}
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
        noun={tr("รายการ", "items")}
        hasMore={paged.hasMore}
        onMore={paged.more}
      />
    </div>
  );
}
