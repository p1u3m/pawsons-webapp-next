"use client";

import { useState, useTransition } from "react";
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";
import { cancelOrderAsAdmin, refundOrderAsAdmin, shipOrder } from "@/app/admin/orders/actions";
import { Notice, adminButton, adminInput, adminLabel } from "./admin-ui";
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

/** Two steps, so a stray tap does not cancel someone's order. */
export function CancelOrderButton({ orderId }: { orderId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  if (!confirming) {
    return (
      <button type="button" className={adminButton("danger")} onClick={() => setConfirming(true)}>
        ยกเลิกออเดอร์
      </button>
    );
  }
  return (
    <div className="grid gap-3">
      <p className="text-body-sm text-ink-soft">
        ยกเลิกแล้วสต็อกและสิทธิ์ใช้โค้ดจะคืนกลับ ลูกค้าจะชำระออเดอร์นี้ไม่ได้อีก
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={pending}
          className={adminButton("danger")}
          onClick={() =>
            start(async () => {
              const result = await cancelOrderAsAdmin(orderId);
              if (result.error) setError(result.error);
            })
          }
        >
          {pending ? "กำลังยกเลิก…" : "ยืนยันยกเลิก"}
        </button>
        <button
          type="button"
          disabled={pending}
          className={adminButton("secondary")}
          onClick={() => setConfirming(false)}
        >
          ไม่ยกเลิก
        </button>
      </div>
      {error ? <Notice tone="error">{error}</Notice> : null}
    </div>
  );
}

/**
 * Refund in full, from the order header: quiet like Delete, and it asks first in a panel that
 * floats under the button. "คืนสต็อก" starts ticked while the parcel has not gone out.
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
  const [open, setOpen] = useState(false);
  const [restock, setRestock] = useState(!shipped);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        className={adminButton("quiet")}
        onClick={() => setOpen(!open)}
      >
        <ArrowCounterClockwiseIcon aria-hidden="true" className="size-4" /> คืนเงิน
      </button>
      {open ? (
        <div
          role="group"
          aria-label="ยืนยันการคืนเงิน"
          className="absolute top-full right-0 z-20 mt-2 grid w-[min(320px,calc(100vw-32px))] gap-3 rounded-tile border border-danger/30 bg-cream p-3 shadow-card"
        >
          <p className="text-body-sm text-danger-ink">
            คืนเงิน <strong className="tabular-nums">{amountLabel}</strong> เต็มจำนวนให้ลูกค้าผ่าน
            Stripe ทำแล้วย้อนกลับไม่ได้
          </p>
          <label className="flex min-h-11 items-start gap-3 text-body-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={restock}
              onChange={(event) => setRestock(event.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-ink"
            />
            <span className="grid gap-0.5">
              คืนสต็อก
              <span className="text-caption font-normal text-ink-muted">
                {shipped ? "ส่งของไปแล้ว ติ๊กเมื่อได้ของคืนมา" : "ยังไม่ได้ส่งของ ของกลับเข้าสต็อก"}
              </span>
            </span>
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={pending}
              className={adminButton("secondary")}
              onClick={() => setOpen(false)}
            >
              ไม่คืน
            </button>
            <button
              type="button"
              disabled={pending}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-danger px-4 text-body-sm font-semibold text-cream hover:bg-danger-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-50"
              onClick={() =>
                start(async () => {
                  const result = await refundOrderAsAdmin(orderId, restock);
                  if (result.error) setError(result.error);
                  else setOpen(false);
                })
              }
            >
              {pending ? "กำลังคืนเงิน…" : "ยืนยันคืนเงิน"}
            </button>
          </div>
          {error ? (
            <p role="alert" className="text-caption text-danger-ink">
              {error}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
