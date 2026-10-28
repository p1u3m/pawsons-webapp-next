"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import {
  createDiscount,
  deleteDiscount,
  setDiscountActive,
  updateDiscountLimits,
} from "@/app/admin/discounts/actions";
import type { FormState } from "@/lib/admin/form";
import { cn } from "@/lib/utils";
import {
  AdminSelect,
  Notice,
  adminButton,
  adminCard,
  adminHint,
  adminInput,
  adminLabel,
} from "./admin-ui";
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
          <AdminSelect
            name="kind"
            value={kind}
            onChange={(event) => setKind(event.target.value)}
            className={adminInput}
          >
            <option value="percent">ลดเป็นเปอร์เซ็นต์</option>
            <option value="amount">ลดเป็นบาท</option>
          </AdminSelect>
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

export type DiscountView = {
  id: string;
  code: string;
  active: boolean;
  usedCount: number;
  maxUses: number | null;
  /** YYYY-MM-DD in Thai time, or empty: the value the date field takes. */
  expires: string;
  discountLabel: string;
  usageLabel: string;
  expiresLabel: string;
  /** The state badge, drawn by the page. */
  state: ReactNode;
};

/**
 * One code in the table. "แก้" opens the limits form in a row of its own under the code, across
 * the whole table, so opening it never changes the width of a column.
 */
export function DiscountTableRow(view: DiscountView) {
  const [editing, setEditing] = useState(false);
  const tint = editing ? "bg-paper-soft" : undefined;
  return (
    <>
      <tr className={tint}>
        <td className="font-bold tracking-wide">{view.code}</td>
        <td>{view.discountLabel}</td>
        <td>{view.usageLabel}</td>
        <td>{view.expiresLabel}</td>
        <td>{view.state}</td>
        <td className="text-right">
          <DiscountActions view={view} editing={editing} onEdit={() => setEditing(!editing)} />
        </td>
      </tr>
      {editing ? (
        <tr className={cn(tint, "border-t-0!")}>
          <td colSpan={6} className="pt-0!">
            <DiscountLimitsForm view={view} onDone={() => setEditing(false)} />
          </td>
        </tr>
      ) : null}
    </>
  );
}

/** The same controls under a code on phones. */
export function DiscountStack(view: DiscountView) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="grid gap-2">
      <DiscountActions view={view} editing={editing} onEdit={() => setEditing(!editing)} />
      {editing ? <DiscountLimitsForm view={view} onDone={() => setEditing(false)} /> : null}
    </div>
  );
}

/**
 * Edit the limits, switch on/off and delete. An unused code goes at once; a used one asks
 * first, since people may still have it. Orders keep the code's name and discount either way.
 */
function DiscountActions({
  view,
  editing,
  onEdit,
}: {
  view: DiscountView;
  editing: boolean;
  onEdit: () => void;
}) {
  const { id, active, usedCount } = view;
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();
  const run = (task: () => Promise<FormState>) =>
    start(async () => {
      const result = await task();
      setError(result.error ?? "");
    });
  const alert = error ? (
    <span role="alert" className="text-caption text-danger-ink">
      {error}
    </span>
  ) : null;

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
        {alert}
      </div>
    );
  }

  return (
    <div className="grid justify-items-start gap-1 md:justify-items-end">
      <div className="flex gap-2">
        <button
          type="button"
          aria-expanded={editing}
          className={cn(adminButton("secondary"), editing && "border-ink")}
          onClick={onEdit}
        >
          แก้
        </button>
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
      {alert}
    </div>
  );
}

/** How many times the code may be used and until when. Closes itself once saved. */
function DiscountLimitsForm({ view, onDone }: { view: DiscountView; onDone: () => void }) {
  const { state, form, pending } = useAdminForm(updateDiscountLimits.bind(null, view.id));
  useEffect(() => {
    if (state.ok) onDone();
  }, [state, onDone]);
  return (
    <form {...form} className="flex flex-wrap items-end gap-3">
      <label className={adminLabel}>
        ใช้ได้กี่ครั้ง
        <input
          name="max_uses"
          type="number"
          min={1}
          defaultValue={view.maxUses ?? ""}
          placeholder="ไม่จำกัด"
          aria-label={`ใช้ได้กี่ครั้ง (${view.code})`}
          className={`${adminInput} w-32 tabular-nums`}
        />
      </label>
      <label className={adminLabel}>
        ใช้ได้ถึงวันที่
        <input
          name="expires"
          type="date"
          defaultValue={view.expires}
          aria-label={`ใช้ได้ถึงวันที่ (${view.code})`}
          className={`${adminInput} w-auto`}
        />
      </label>
      <div className="flex gap-2 max-md:basis-full">
        <button
          type="submit"
          disabled={pending}
          aria-label={`บันทึกการแก้ ${view.code}`}
          className={adminButton()}
        >
          {pending ? "กำลังบันทึก…" : "บันทึก"}
        </button>
        <button type="button" className={adminButton("secondary")} onClick={onDone}>
          ยกเลิก
        </button>
      </div>
      <span className={`${adminHint} basis-full`}>
        เว้นว่างได้: ไม่จำกัดจำนวนครั้ง หรือไม่หมดอายุ
      </span>
      {state.error ? (
        <div className="basis-full">
          <Notice tone="error">{state.error}</Notice>
        </div>
      ) : null}
    </form>
  );
}
