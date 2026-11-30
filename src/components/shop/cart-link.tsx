"use client";

import Link from "next/link";
import { ShoppingBagIcon } from "@phosphor-icons/react";
import { floatingButton, floatingSpot } from "@/components/finch/finch-shared";
import { pillButton } from "@/components/pill-button";
import { cn } from "@/lib/utils";
import { useCart } from "@/lib/shop/cart-store";

/** A button to the cart with the number of pieces in it. */
export function CartLink() {
  const { count } = useCart();
  return (
    <Link
      href="/shop/cart"
      aria-label={`ตะกร้า ${count} ชิ้น`}
      className={pillButton({ variant: "secondary", size: "sm" })}
    >
      <ShoppingBagIcon size={20} weight="bold" aria-hidden="true" />
      ตะกร้า
      {count > 0 ? (
        <span className="rounded-full bg-sun px-2 py-0.5 text-caption font-bold text-sun-ink">
          {count}
        </span>
      ) : null}
    </Link>
  );
}

/** The cart as a round button floating top right, across from the back button (product pages). */
export function FloatingCartLink() {
  const { count } = useCart();
  return (
    <Link
      href="/shop/cart"
      aria-label={`ตะกร้า ${count} ชิ้น`}
      title="ตะกร้า"
      className={cn(floatingButton, floatingSpot.end)}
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
