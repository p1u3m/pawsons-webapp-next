import Link from "next/link";
import { notFound } from "next/navigation";
import { pillButton } from "@/components/pill-button";
import { OrderResultPoller } from "@/components/shop/order-result-poller";
import { SignInPrompt } from "@/components/shop/sign-in-prompt";
import { EmptyState, SuccessBadge } from "@/components/states";
import { parseOrderId } from "@/lib/shop/orders";
import { createClient } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  return { title: (await getT()).tr("ผลการชำระเงิน", "Payment result") };
}

/** Where Stripe sends the shopper back. It never trusts the address: the order's own status decides. */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const id = parseOrderId((await searchParams).order ?? "");
  if (!id) notFound();
  const { tr } = await getT();

  const supabase = await createClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  if (!supabase || !user) {
    return (
      <div className="wrap pt-6 pb-16">
        <SignInPrompt
          next={`/shop/order-result?order=${id}`}
          title={tr("เข้าสู่ระบบเพื่อดูผลการชำระเงิน", "Sign in to see your payment result")}
        />
      </div>
    );
  }
  const { data: order } = await supabase
    .from("shop_orders")
    .select("id,status")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!order) notFound();

  const link = (href: string, label: string) => (
    <Link href={href} className={pillButton({ variant: "secondary", size: "sm" })}>
      {label}
    </Link>
  );

  if (order.status === "paid") {
    return (
      <EmptyState
        title={tr("ชำระเงินแล้ว ขอบคุณนะ", "Paid. Thank you!")}
        icon={<SuccessBadge />}
        action={link(`/shop/orders/${order.id}`, tr("ดูออเดอร์", "View order"))}
      >
        {tr(
          "เราได้รับเงินเรียบร้อย และจะจัดของส่งให้เร็วที่สุด",
          "We received your payment and will send your things as soon as we can.",
        )}
      </EmptyState>
    );
  }
  if (order.status === "canceled") {
    return (
      <EmptyState
        title={tr("ออเดอร์นี้ถูกยกเลิก", "This order was cancelled")}
        action={link("/shop", tr("กลับไปร้านค้า", "Back to the shop"))}
      >
        {tr(
          "ไม่มีการตัดเงินสำหรับออเดอร์นี้ ของที่จองไว้กลับเข้าร้านแล้ว",
          "Nothing was charged for this order. The items you held are back in the shop.",
        )}
      </EmptyState>
    );
  }
  return (
    <EmptyState
      title={tr("รอยืนยันการชำระเงิน", "Waiting for payment confirmation")}
      action={
        <div className="grid justify-items-center gap-3">
          <OrderResultPoller active />
          {link(`/shop/orders/${order.id}`, tr("ดูออเดอร์", "View order"))}
        </div>
      }
    >
      {tr(
        "ถ้าจ่ายด้วย PromptPay อาจใช้เวลาสักครู่กว่าธนาคารจะยืนยัน",
        "If you paid with PromptPay, the bank may take a moment to confirm.",
      )}
    </EmptyState>
  );
}
