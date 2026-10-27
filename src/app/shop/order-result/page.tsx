import Link from "next/link";
import { notFound } from "next/navigation";
import { pillButton } from "@/components/pill-button";
import { OrderResultPoller } from "@/components/shop/order-result-poller";
import { SignInPrompt } from "@/components/shop/sign-in-prompt";
import { EmptyState, SuccessBadge } from "@/components/states";
import { parseOrderId } from "@/lib/shop/orders";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "ผลการชำระเงิน" };

/** Where Stripe sends the shopper back. It never trusts the address: the order's own status decides. */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const id = parseOrderId((await searchParams).order ?? "");
  if (!id) notFound();

  const supabase = await createClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  if (!supabase || !user) {
    return (
      <div className="wrap pt-6 pb-16">
        <SignInPrompt
          next={`/shop/order-result?order=${id}`}
          title="เข้าสู่ระบบเพื่อดูผลการชำระเงิน"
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
        title="ชำระเงินแล้ว ขอบคุณนะ"
        icon={<SuccessBadge />}
        action={link(`/shop/orders/${order.id}`, "ดูออเดอร์")}
      >
        เราได้รับเงินเรียบร้อย และจะจัดของส่งให้เร็วที่สุด
      </EmptyState>
    );
  }
  if (order.status === "canceled") {
    return (
      <EmptyState title="ออเดอร์นี้ถูกยกเลิก" action={link("/shop", "กลับไปร้านค้า")}>
        ไม่มีการตัดเงินสำหรับออเดอร์นี้ ของที่จองไว้กลับเข้าร้านแล้ว
      </EmptyState>
    );
  }
  return (
    <EmptyState
      title="รอยืนยันการชำระเงิน"
      action={
        <div className="grid justify-items-center gap-3">
          <OrderResultPoller active />
          {link(`/shop/orders/${order.id}`, "ดูออเดอร์")}
        </div>
      }
    >
      ถ้าจ่ายด้วย PromptPay อาจใช้เวลาสักครู่กว่าธนาคารจะยืนยัน
    </EmptyState>
  );
}
