import { EmptyState } from "@/components/states";
import { CartLink } from "@/components/shop/cart-link";
import { OrdersLink } from "@/components/shop/orders-link";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { getProducts } from "@/lib/shop/products";

export const metadata = { title: "Shop" };

// Prices and stock change rarely: serve a static page and refresh it at most every 5 minutes.
// The database decides what can really be bought when the order is placed.
export const revalidate = 300;

export default async function Page() {
  const products = await getProducts();
  return (
    <div className="wrap grid gap-6 pt-6 pb-16 md:gap-8 md:pt-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-2">
          <h1 className="text-[clamp(32px,4.2vw,44px)]">ของจากเพื่อน ๆ</h1>
          <p className="max-w-[48ch] text-body text-ink-soft">
            สติ๊กเกอร์และโปสการ์ดตัวเล็ก ๆ ไว้แต่งสมุดหรือส่งความคิดถึง ส่งฟรีทุกออเดอร์
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <OrdersLink />
          <CartLink />
        </div>
      </header>
      {products.length === 0 ? (
        <EmptyState title="ร้านกำลังเตรียมของ" headingLevel={2}>
          แวะมาใหม่อีกครั้งนะ เพื่อน ๆ กำลังจัดชั้นวางอยู่
        </EmptyState>
      ) : (
        <ShopBrowser products={products} />
      )}
    </div>
  );
}
