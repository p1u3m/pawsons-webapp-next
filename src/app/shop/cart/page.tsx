import { Page, PageHeader } from "@/components/layout/page-layout";
import { BackButton } from "@/components/paper-ui";
import { CartView } from "@/components/shop/cart-view";

export const metadata = { title: "ตะกร้า" };

export default function CartPage() {
  return (
    <Page className="md:gap-8">
      <PageHeader
        before={<BackButton href="/shop" label="กลับไปร้านค้า" />}
        eyebrow="ร้านค้า"
        emoji="shopping_cart"
        title="ตะกร้าของคุณ"
      />
      <CartView />
    </Page>
  );
}
