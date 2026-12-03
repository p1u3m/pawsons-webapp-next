import { Page, PageHeader } from "@/components/layout/page-layout";
import { EmptyState } from "@/components/states";
import { FloatingShopLinks } from "@/components/shop/orders-link";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { getProducts } from "@/lib/shop/products";

export const metadata = { title: "Shop" };

// Prices and stock change rarely: serve a static page and refresh it at most every 5 minutes.
// The database decides what can really be bought when the order is placed.
export const revalidate = 300;

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <Page className="md:gap-8">
      <FloatingShopLinks />
      <PageHeader
        eyebrow="ร้านค้า"
        emoji="wrapped_gift"
        title="ของจากเพื่อน ๆ"
        lead="สติ๊กเกอร์และโปสการ์ดตัวเล็ก ๆ ไว้แต่งสมุดหรือส่งความคิดถึง ส่งฟรีทุกออเดอร์"
      />
      {products.length === 0 ? (
        <EmptyState title="ร้านกำลังเตรียมของ" headingLevel={2}>
          แวะมาใหม่อีกครั้งนะ เพื่อน ๆ กำลังจัดชั้นวางอยู่
        </EmptyState>
      ) : (
        <ShopBrowser products={products} />
      )}
    </Page>
  );
}
