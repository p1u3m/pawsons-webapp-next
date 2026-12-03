import Image from "next/image";
import Link from "next/link";
import { PicturePlaceholder } from "@/components/picture-placeholder";
import { houseVars } from "@/components/tiles";
import { getCharacter } from "@/lib/data";
import { productImageUrl } from "@/lib/shop/images";
import { T } from "@/lib/i18n/client";
import { kindLabel } from "@/lib/shop/kinds";
import { formatBaht } from "@/lib/shop/money";
import type { ProductRow } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

const pill = "min-w-0 truncate rounded-full bg-paper-soft px-2 py-0.5 font-semibold text-ink-soft";

/**
 * One product: a square picture (or a quiet icon while it has none), the name,
 * what it is and the price. Safe in server and client components.
 */
export function ProductCard({
  product,
  className,
  ...rest
}: {
  product: ProductRow;
  className?: string;
  "data-testid"?: string;
}) {
  const c = product.character_type ? getCharacter(product.character_type) : undefined;
  const src = productImageUrl(product.image_path);
  const soldOut = product.stock_qty <= 0;
  return (
    <Link
      href={`/shop/${product.slug}`}
      style={c ? houseVars(c.house) : undefined}
      className={cn(
        "group flex min-w-0 flex-col rounded-card-sm bg-cream p-1.5 text-ink press-card [--depth:3px] md:p-2.5",
        className,
      )}
      {...rest}
    >
      <span className="relative block aspect-square overflow-hidden rounded-tile bg-paper-soft">
        {src ? (
          <Image
            src={src}
            alt=""
            fill
            sizes="(max-width: 767px) 45vw, 240px"
            className={cn("object-cover", soldOut && "opacity-60")}
          />
        ) : (
          <PicturePlaceholder />
        )}
        {soldOut ? (
          <span className="absolute top-2 left-2 rounded-full bg-ink px-2.5 py-0.5 text-caption font-semibold text-cream">
            <T th="หมด" en="Sold out" />
          </span>
        ) : null}
      </span>
      {/* min-w-0 keeps the column at the card width (a long name wraps); the price sinks to the bottom. */}
      <span className="flex min-w-0 flex-1 flex-col gap-1.5 px-1.5 pt-2.5 pb-1.5 md:px-2 md:pt-3.5 md:pb-2">
        <span className="line-clamp-2 text-body font-bold text-pretty wrap-break-word">
          {product.title}
        </span>
        {/* One line of tags: a long kind is cut short so every price sits at the same height. */}
        <span className="flex min-w-0 items-center gap-1 text-caption">
          <span className={pill}>
            <T th={kindLabel(product.kind)} en={kindLabel(product.kind, "en")} />
          </span>
          {product.is_test ? (
            <span className={pill}>
              <T th="ทดสอบ" en="Test" />
            </span>
          ) : null}
          {c ? (
            <span className="shrink-0 rounded-full bg-(--band) px-2 py-0.5 font-bold text-(--house-ink)">
              {c.type}
            </span>
          ) : null}
        </span>
        <span className="mt-auto pt-0.5 text-body-sm font-bold">
          {formatBaht(product.price_satang)}
        </span>
      </span>
    </Link>
  );
}
