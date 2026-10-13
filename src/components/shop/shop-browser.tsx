"use client";

import { useState } from "react";
import { LoadMore } from "@/components/load-more";
import { chipButton } from "@/components/paper-ui";
import { ProductCard } from "@/components/shop/product-card";
import { kindLabel } from "@/lib/shop/kinds";
import type { ProductRow } from "@/lib/shop/types";
import { usePaged } from "@/lib/use-paged";

const ALL = "all";

/** The product list with chips for each kind. All products arrive from the server; the chips only hide some. */
export function ShopBrowser({ products }: { products: ProductRow[] }) {
  const [kind, setKind] = useState(ALL);
  const kinds = [...new Set(products.map((p) => p.kind))];
  const shown = kind === ALL ? products : products.filter((p) => p.kind === kind);
  const paged = usePaged(shown, kind);

  return (
    <>
      <div className="grid gap-3">
        {/* One kind needs no filter. */}
        {kinds.length > 1 ? (
          <div role="group" aria-label="กรองตามชนิด" className="flex flex-wrap gap-2">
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
        <p role="status" className="text-body-sm text-ink-muted">
          {shown.length} รายการ
        </p>
      </div>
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
