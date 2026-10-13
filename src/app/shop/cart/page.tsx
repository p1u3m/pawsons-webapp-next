import { BackButton } from "@/components/paper-ui";
import { CartView } from "@/components/shop/cart-view";

export const metadata = { title: "ตะกร้า" };

export default function Page() {
  return (
    <div className="wrap grid gap-6 pt-6 pb-16 md:gap-8 md:pt-10">
      <div className="grid gap-4">
        <div>
          <BackButton href="/shop" label="กลับไปร้านค้า" />
        </div>
        <h1 className="text-[clamp(32px,4.2vw,44px)]">ตะกร้าของคุณ</h1>
      </div>
      <CartView />
    </div>
  );
}
