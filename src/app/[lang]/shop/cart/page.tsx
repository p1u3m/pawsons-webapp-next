import { Page, PageHeader } from "@/components/layout/page-layout";
import { BackButton } from "@/components/paper-ui";
import { CartView } from "@/components/shop/cart-view";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  return { title: (await getT()).tr("ตะกร้า", "Cart") };
}

export default async function CartPage() {
  const { tr } = await getT();
  return (
    <Page className="md:gap-8">
      <PageHeader
        before={<BackButton href="/shop" label={tr("กลับไปร้านค้า", "Back to the shop")} />}
        eyebrow={tr("ร้านค้า", "Shop")}
        emoji="shopping_cart"
        title={tr("ตะกร้าของคุณ", "Your cart")}
      />
      <CartView />
    </Page>
  );
}
