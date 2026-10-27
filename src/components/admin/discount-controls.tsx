"use client";

import { useState, useTransition } from "react";
import {
  createDiscount,
  deleteDiscount,
  setDiscountActive,
  updateDiscountLimits,
} from "@/app/admin/discounts/actions";
import { Notice, adminButton, adminCard, adminHint, adminInput, adminLabel } from "./admin-ui";
import { useAdminForm } from "./use-admin-form";

export function NewDiscountForm() {
  const { state, form, pending } = useAdminForm(createDiscount);
  const [kind, setKind] = useState("percent");
  return (
    <form {...form} className={`${adminCard} grid gap-4`}>
      <h2 className="text-lead font-bold">สร้างโค้ดใหม่</h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <label className={`${adminLabel} col-span-2 lg:col-span-1`}>
          โค้ด
          <input
            name="code"
            required
            maxLength={32}
            autoCapitalize="characters"
            placeholder="เช่น HELLO10"
            className={`${adminInput} uppercase`}
          />
        </label>
        <label className={adminLabel}>
          ชนิด
          <select
            name="kind"
            value={kind}
            onChange={(event) => setKind(event.target.value)}
            className={adminInput}
          >
            <option value="percent">ลดเป็นเปอร์เซ็นต์</option>
            <option value="amount">ลดเป็นบาท</option>
          </select>
        </label>
        <label className={adminLabel}>
          มูลค่า
          <input name="value" required inputMode="decimal" className={adminInput} />
          <span className={adminHint}>{kind === "percent" ? "1 ถึง 100 (%)" : "เป็นบาท"}</span>
        </label>
        <label className={adminLabel}>
          ใช้ได้กี่ครั้ง
          <input name="max_uses" type="number" min={1} className={adminInput} />
          <span className={adminHint}>เว้นว่าง = ไม่จำกัด</span>
        </label>
        <label className={adminLabel}>
          ใช้ได้ถึงวันที่
          <input name="expires" type="date" className={adminInput} />
          <span className={adminHint}>เว้นว่าง = ไม่หมดอายุ</span>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={adminButton()}>
          {pending ? "กำลังสร้าง…" : "สร้างโค้ด"}
        </button>
        <p className={adminHint}>
          ส่วนลดไม่ทำให้ยอดต่ำกว่า 10 บาท และลูกค้าต้องเข้าสู่ระบบก่อนใช้โค้ด
        </p>
      </div>
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}
      {state.ok ? <Notice tone="ok">{state.message}</Notice> : null}
    </form>
  );
}

/** Switch on/off, and delete while nobody has used the code. */
/**
 * Switch on/off and delete. An unused code goes at once; a used one asks first, since people may
 * still have it. Orders keep the code's name and discount either way.
 */
export function DiscountRowActions({
  id,
  active,
  usedCount,
}: {
  id: string;
  active: boolean;
  usedCount: number;
}) {
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();
  const run = (task: () => Promise<{ error?: string }>) =>
    start(async () => {
      const result = await task();
      setError(result.error ?? "");
    });

  if (confirming) {
    return (
      <div className="grid justify-items-start gap-2 md:justify-items-end">
        <p className="text-caption text-ink-soft">
          ใช้ไปแล้ว {usedCount} ครั้ง ลบแล้วจะใช้โค้ดนี้ไม่ได้อีก
          (ออเดอร์เดิมยังเห็นชื่อโค้ดและส่วนลด)
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={pending}
            className={adminButton("danger")}
            onClick={() => run(() => deleteDiscount(id))}
          >
            {pending ? "กำลังลบ…" : "ยืนยันลบ"}
          </button>
          <button
            type="button"
            disabled={pending}
            className={adminButton("secondary")}
            onClick={() => setConfirming(false)}
          >
            ไม่ลบ
          </button>
        </div>
        {error ? (
          <span role="alert" className="text-caption text-danger-ink">
            {error}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div className="grid justify-items-start gap-1 md:justify-items-end">
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pending}
          className={adminButton("secondary")}
          onClick={() => run(() => setDiscountActive(id, !active))}
        >
          {active ? "ปิดใช้" : "เปิดใช้"}
        </button>
        <button
          type="button"
          disabled={pending}
          className={adminButton("danger")}
          onClick={() => (usedCount > 0 ? setConfirming(true) : run(() => deleteDiscount(id)))}
        >
          ลบ
        </button>
      </div>
      {error ? (
        <span role="alert" className="text-caption text-danger-ink">
          {error}
        </span>
      ) : null}
    </div>
  );
}

export function DiscountLimitsForm({
  id,
  maxUses,
  expires,
}: {
  id: string;
  maxUses: number | null;
  /** YYYY-MM-DD in Thai time, or empty. */
  expires: string;
}) {
  const { state, form, pending } = useAdminForm(updateDiscountLimits.bind(null, id));
  return (
    <details className="text-body-sm">
      <summary className="min-h-11 cursor-pointer content-center text-ink-muted underline">
        แก้จำนวนครั้งหรือวันหมดอายุ
      </summary>
      <form {...form} className="mt-2 flex flex-wrap items-end gap-2">
        <label className={adminLabel}>
          ใช้ได้กี่ครั้ง
          <input
            name="max_uses"
            type="number"
            min={1}
            defaultValue={maxUses ?? ""}
            className={`${adminInput} w-28`}
          />
        </label>
        <label className={adminLabel}>
          ใช้ได้ถึงวันที่
          <input
            name="expires"
            type="date"
            defaultValue={expires}
            className={`${adminInput} w-auto`}
          />
        </label>
        <button type="submit" disabled={pending} className={adminButton("secondary")}>
          บันทึก
        </button>
        {state.error ? <Notice tone="error">{state.error}</Notice> : null}
        {state.ok ? <Notice tone="ok">{state.message}</Notice> : null}
      </form>
    </details>
  );
}
