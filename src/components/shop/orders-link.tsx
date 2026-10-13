import Link from "next/link";
import { ReceiptIcon } from "@phosphor-icons/react/dist/ssr";
import { pillButton } from "@/components/pill-button";

/** A button to the person's orders. Signed-out visitors land on the page's sign-in prompt. */
export function OrdersLink() {
  return (
    <Link href="/shop/orders" className={pillButton({ variant: "secondary", size: "sm" })}>
      <ReceiptIcon size={20} weight="bold" aria-hidden="true" />
      ออเดอร์ของฉัน
    </Link>
  );
}
