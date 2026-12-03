"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cancelOrder, resumePayment } from "@/app/[lang]/shop/orders/actions";
import { pillButton } from "@/components/pill-button";
import { useT } from "@/lib/i18n/client";
import type { Translate } from "@/lib/i18n/lang";

const reasons = (tr: Translate): Record<string, string> => ({
  not_signed_in: tr("เข้าสู่ระบบอีกครั้งก่อนนะ", "Please sign in again first."),
  not_found: tr("ไม่พบออเดอร์นี้", "This order was not found."),
  already_paid: tr(
    "ออเดอร์นี้ชำระเงินแล้ว รีเฟรชหน้านี้เพื่อดูสถานะล่าสุด",
    "This order is already paid. Refresh the page to see the latest status.",
  ),
  expired: tr(
    "หน้าชำระเงินหมดอายุแล้ว ออเดอร์ถูกยกเลิกและคืนของเข้าร้านให้แล้ว ลองสั่งใหม่ได้เลย",
    "The payment page expired. The order was cancelled and its items went back to the shop. You can order again.",
  ),
  error: tr(
    "ตอนนี้ทำรายการนี้ไม่ได้ ลองอีกครั้งในอีกสักครู่นะ",
    "This cannot be done right now. Try again in a moment.",
  ),
});

/** Pay again or cancel an order that is still waiting for payment. */
export function OrderActions({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const { tr } = useT();
  const REASONS = reasons(tr);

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
          {tr("จ่ายต่อ", "Continue to pay")}
        </button>
        {confirming ? (
          <>
            <button
              type="button"
              onClick={cancel}
              aria-busy={busy}
              className={pillButton({ variant: "secondary", size: "sm" })}
            >
              {tr("ยืนยันยกเลิก", "Yes, cancel")}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className={pillButton({ variant: "secondary", size: "sm" })}
            >
              {tr("ไม่ยกเลิก", "Keep order")}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className={pillButton({ variant: "secondary", size: "sm" })}
          >
            {tr("ยกเลิกออเดอร์", "Cancel order")}
          </button>
        )}
      </div>
      {confirming ? (
        <p className="text-body-sm text-ink-muted">
          {tr(
            "ของที่จองไว้จะกลับเข้าร้าน และโค้ดส่วนลดจะคืนให้",
            "The items you held go back to the shop, and your discount code is returned.",
          )}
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
