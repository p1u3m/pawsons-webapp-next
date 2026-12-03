import { Page, PageHeader } from "@/components/layout/page-layout";
import { EmptyState } from "@/components/states";
import { FloatingShopLinks } from "@/components/shop/orders-link";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { getProducts } from "@/lib/shop/products";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  return { title: (await getT()).tr("ร้านค้า", "Shop") };
}

// Prices and stock change rarely: serve a static page and refresh it at most every 5 minutes.
// The database decides what can really be bought when the order is placed.
export const revalidate = 300;

export default async function ShopPage() {
  const { lang, tr } = await getT();
  const products = await getProducts(lang);
  return (
    <Page className="md:gap-8">
      <FloatingShopLinks />
      <PageHeader
        eyebrow={tr("ร้านค้า", "Shop")}
        emoji="wrapped_gift"
        title={tr("ของจากเพื่อน ๆ", "Things from the friends")}
        lead={tr(
          "สติ๊กเกอร์และโปสการ์ดตัวเล็ก ๆ ไว้แต่งสมุดหรือส่งความคิดถึง ส่งฟรีทุกออเดอร์",
          "Little stickers and postcards to decorate a notebook or send some love. Free shipping on every order.",
        )}
      />
      {products.length === 0 ? (
        <EmptyState title={tr("ร้านกำลังเตรียมของ", "The shop is getting ready")} headingLevel={2}>
          {tr(
            "แวะมาใหม่อีกครั้งนะ เพื่อน ๆ กำลังจัดชั้นวางอยู่",
            "Come back soon: the friends are stocking the shelves.",
          )}
        </EmptyState>
      ) : (
        <ShopBrowser products={products} />
      )}
    </Page>
  );
}
