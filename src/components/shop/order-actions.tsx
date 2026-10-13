"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cancelOrder, resumePayment } from "@/app/shop/orders/actions";
import { pillButton } from "@/components/pill-button";

const REASONS: Record<string, string> = {
  not_signed_in: "เข้าสู่ระบบอีกครั้งก่อนนะ",
  not_found: "ไม่พบออเดอร์นี้",
  already_paid: "ออเดอร์นี้ชำระเงินแล้ว รีเฟรชหน้านี้เพื่อดูสถานะล่าสุด",
  expired: "หน้าชำระเงินหมดอายุแล้ว ออเดอร์ถูกยกเลิกและคืนของเข้าร้านให้แล้ว ลองสั่งใหม่ได้เลย",
  error: "ตอนนี้ทำรายการนี้ไม่ได้ ลองอีกครั้งในอีกสักครู่นะ",
};

/** Pay again or cancel an order that is still waiting for payment. */
export function OrderActions({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function pay() {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    const result = await resumePayment(orderId).catch(() => null);
    if (result?.ok) {
      window.location.assign(result.url);
      return;
    }
    setMessage(REASONS[result?.reason ?? "error"]);
    setBusy(false);
    router.refresh();
  }

  async function cancel() {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    const result = await cancelOrder(orderId).catch(() => null);
    setConfirming(false);
    if (!result?.ok) setMessage(REASONS[result?.reason ?? "error"]);
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={pay} aria-busy={busy} className={pillButton()}>
          จ่ายต่อ
        </button>
        {confirming ? (
          <>
            <button
              type="button"
              onClick={cancel}
              aria-busy={busy}
              className={pillButton({ variant: "secondary", size: "sm" })}
            >
              ยืนยันยกเลิก
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className={pillButton({ variant: "secondary", size: "sm" })}
            >
              ไม่ยกเลิก
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className={pillButton({ variant: "secondary", size: "sm" })}
          >
            ยกเลิกออเดอร์
          </button>
        )}
      </div>
      {confirming ? (
        <p className="text-body-sm text-ink-muted">
          ของที่จองไว้จะกลับเข้าร้าน และโค้ดส่วนลดจะคืนให้
        </p>
      ) : null}
      {message ? (
        <p role="alert" className="text-body-sm text-danger-ink">
          {message}
        </p>
      ) : null}
    </div>
  );
}
