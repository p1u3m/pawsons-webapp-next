"use client";

import Link from "next/link";
import { ShoppingBagIcon } from "@phosphor-icons/react";
import { floatingButton, floatingSpot } from "@/components/finch/finch-shared";
import { cn } from "@/lib/utils";
import { useCart } from "@/lib/shop/cart-store";
import { useT } from "@/lib/i18n/client";

/**
 * The cart as a round button floating top right, across from the back button (product pages).
 * `inline` leaves the placing to a group around it (the shop's FloatingShopLinks).
 */
export function FloatingCartLink({ inline = false }: { inline?: boolean }) {
  const { count } = useCart();
  const { tr } = useT();
  return (
    <Link
      href="/shop/cart"
      aria-label={tr(`ตะกร้า ${count} ชิ้น`, `Cart, ${count} ${count === 1 ? "item" : "items"}`)}
      title={tr("ตะกร้า", "Cart")}
      className={cn(floatingButton, "relative", !inline && floatingSpot.end)}
    >
      <ShoppingBagIcon size={24} weight="bold" aria-hidden="true" />
      {count > 0 ? (
        <span className="absolute -top-1 -right-1 grid min-w-6 place-items-center rounded-full bg-sun px-1.5 py-0.5 text-caption font-bold text-sun-ink">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
