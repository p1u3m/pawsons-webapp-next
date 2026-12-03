import Link from "next/link";
import { ReceiptIcon } from "@phosphor-icons/react/dist/ssr";
import { floatingButton, floatingSpot } from "@/components/finch/finch-shared";
import { FloatingCartLink } from "@/components/shop/cart-link";
import { cn } from "@/lib/utils";

/**
 * The shop's two round buttons floating top right, across from the menu: my orders, then the
 * cart. Signed-out visitors who open orders land on the page's sign-in prompt.
 */
export function FloatingShopLinks() {
  return (
    <div className={cn(floatingSpot.end, "flex gap-2")}>
      <Link
        href="/shop/orders"
        aria-label="ออเดอร์ของฉัน"
        title="ออเดอร์ของฉัน"
        className={floatingButton}
      >
        <ReceiptIcon size={24} weight="bold" aria-hidden="true" />
      </Link>
      <FloatingCartLink inline />
    </div>
  );
}
