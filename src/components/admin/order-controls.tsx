"use client";

import { useState, useTransition } from "react";
import { cancelOrderAsAdmin, shipOrder } from "@/app/admin/orders/actions";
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
              if (!result.ok) setError(result.error);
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
