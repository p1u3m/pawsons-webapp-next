"use client";

import { useState } from "react";
import {
  cancelOrderAsAdmin,
  refundOrderAsAdmin,
  shipOrder,
} from "@/app/[lang]/admin/orders/actions";
import { Notice, adminButton, adminInput, adminLabel } from "./admin-ui";
import { ConfirmAction } from "./confirm-action";
import { useAdminForm } from "./use-admin-form";

export function ShipForm({
  orderId,
  carrier,
  tracking,
  shipped = false,
}: {
  orderId: string;
  carrier: string | null;
  tracking: string | null;
  shipped?: boolean;
}) {
  const { state, form, pending } = useAdminForm(shipOrder.bind(null, orderId));
  return (
    <form {...form} className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={adminLabel}>
          ขนส่ง
          <input
            name="carrier"
            defaultValue={carrier ?? ""}
            maxLength={40}
            placeholder="เช่น Kerry, ไปรษณีย์ไทย"
            className={adminInput}
          />
        </label>
        <label className={adminLabel}>
          เลขพัสดุ
          <input
            name="tracking"
            defaultValue={tracking ?? ""}
            maxLength={60}
            required
            className={adminInput}
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={adminButton()}>
          {pending ? "กำลังบันทึก…" : shipped ? "แก้ข้อมูลพัสดุ" : "บันทึกการจัดส่ง"}
        </button>
      </div>
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}
      {state.ok ? <Notice tone="ok">{state.message}</Notice> : null}
    </form>
  );
}

/** Cancels an unpaid order after a confirm. */
export function CancelOrderButton({ orderId }: { orderId: string }) {
  return (
    <ConfirmAction
      label="ยกเลิกออเดอร์"
      tone="danger"
      question="ยืนยันการยกเลิกออเดอร์"
      confirmLabel="ยืนยันยกเลิก"
      pendingLabel="กำลังยกเลิก…"
      cancelLabel="ไม่ยกเลิก"
      onConfirm={() => cancelOrderAsAdmin(orderId)}
    >
      <p>ยกเลิกแล้วสต็อกและสิทธิ์ใช้โค้ดจะคืนกลับ ลูกค้าจะชำระออเดอร์นี้ไม่ได้อีก</p>
    </ConfirmAction>
  );
}

/**
 * Refund in full, from the order header. "คืนสต็อก" starts ticked while the parcel has not
 * gone out (the goods are still here); after shipping, tick it once they come back.
 */
export function RefundButton({
  orderId,
  amountLabel,
  shipped,
}: {
  orderId: string;
  amountLabel: string;
  shipped: boolean;
}) {
  const [restock, setRestock] = useState(!shipped);
  return (
    <ConfirmAction
      label="คืนเงิน"
      icon="refund"
      question="ยืนยันการคืนเงิน"
      confirmLabel="ยืนยันคืนเงิน"
      pendingLabel="กำลังคืนเงิน…"
      cancelLabel="ไม่คืน"
      onConfirm={() => refundOrderAsAdmin(orderId, restock)}
    >
      <p>
        คืนเงิน <strong className="tabular-nums">{amountLabel}</strong> เต็มจำนวนให้ลูกค้าผ่าน
        Stripe ทำแล้วย้อนกลับไม่ได้
      </p>
      <label className="flex min-h-11 items-start gap-3 font-semibold text-foreground">
        <input
          type="checkbox"
          checked={restock}
          onChange={(event) => setRestock(event.target.checked)}
          className="mt-0.5 size-5 shrink-0 accent-ink"
        />
        <span className="grid gap-0.5">
          คืนสต็อก
          <span className="text-xs font-normal text-muted-foreground">
            {shipped ? "ส่งของไปแล้ว ติ๊กเมื่อได้ของคืนมา" : "ยังไม่ได้ส่งของ ของกลับเข้าสต็อก"}
          </span>
        </span>
      </label>
    </ConfirmAction>
  );
}
