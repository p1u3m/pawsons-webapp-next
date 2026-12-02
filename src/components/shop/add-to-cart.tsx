"use client";

import Link from "next/link";
import { useState } from "react";
import { kitButton } from "@/components/kit/kit";
import { textLink } from "@/components/pill-button";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { quantityOf, roomFor } from "@/lib/shop/cart";
import { useCart } from "@/lib/shop/cart-store";

/** Quantity and the add button for one product, limited by stock and by what the cart already holds. */
export function AddToCart({ slug, stock }: { slug: string; stock: number }) {
  const { items, add } = useCart();
  const [wanted, setWanted] = useState(1);
  const [added, setAdded] = useState(false);

  if (stock <= 0) {
    return <p className="text-body font-semibold text-ink-soft">สินค้าหมด</p>;
  }

  const room = roomFor(stock, quantityOf(items, slug));
  if (room <= 0) {
    return (
      <p className="text-body text-ink-soft">
        มีในตะกร้าครบจำนวนที่ซื้อได้แล้ว{" "}
        <Link href="/shop/cart" className={textLink}>
          ไปที่ตะกร้า
        </Link>
      </p>
    );
  }

  const quantity = Math.min(wanted, room);
  return (
    <div className="grid gap-3">
      {/* The main action of the page: beside the quantity, filling the rest of the row. */}
      <div className="flex items-center gap-4">
        <QuantityStepper value={quantity} max={room} onChange={setWanted} />
        <button
          type="button"
          onClick={() => {
            add(slug, quantity);
            setWanted(1);
            setAdded(true);
          }}
          className={kitButton({ size: "lg" })}
        >
          ใส่ตะกร้า
        </button>
      </div>
      <p role="status" className="min-h-6 text-body-sm text-ink-muted">
        {added ? (
          <>
            ใส่ตะกร้าแล้ว{" "}
            <Link href="/shop/cart" className={textLink}>
              ดูตะกร้า
            </Link>
          </>
        ) : null}
      </p>
    </div>
  );
}
