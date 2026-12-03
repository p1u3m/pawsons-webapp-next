"use server";

import { revalidatePage } from "@/lib/i18n/revalidate";
import { getAdmin } from "@/lib/admin/auth";
import { parseDiscountInput, parseDiscountLimits } from "@/lib/admin/discount-input";
import { NO_ACCESS, dbErrorMessage, type FormState } from "@/lib/admin/form";

export async function createDiscount(_prev: FormState, form: FormData): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: NO_ACCESS };
  const parsed = parseDiscountInput(form);
  if (!parsed.ok) return { error: parsed.error };
  const { error } = await admin.supabase.from("discount_codes").insert(parsed.value);
  if (error) return { error: error.code === "23505" ? "มีโค้ดนี้แล้ว" : dbErrorMessage(error) };
  revalidatePage("/admin/discounts");
  return { ok: true, message: `สร้างโค้ด ${parsed.value.code} แล้ว` };
}

/** Changes how many times a code may be used and until when. Blank means no limit. */
export async function updateDiscountLimits(
  id: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: NO_ACCESS };
  const limits = parseDiscountLimits(form);
  if (!limits.ok) return { error: limits.error };
  const { error } = await admin.supabase.from("discount_codes").update(limits.value).eq("id", id);
  if (error) return { error: dbErrorMessage(error) };
  revalidatePage("/admin/discounts");
  return { ok: true, message: "บันทึกแล้ว" };
}

export async function setDiscountActive(id: string, active: boolean): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: NO_ACCESS };
  const { error } = await admin.supabase.from("discount_codes").update({ active }).eq("id", id);
  if (error) return { error: dbErrorMessage(error) };
  revalidatePage("/admin/discounts");
  return { ok: true };
}

/** Deletes a code. Orders that used it keep its name and discount; only the link to it goes. */
export async function deleteDiscount(id: string): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: NO_ACCESS };
  const { data, error } = await admin.supabase
    .from("discount_codes")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) return { error: dbErrorMessage(error) };
  if (!data?.length) return { error: "ไม่พบโค้ดนี้ อาจถูกลบไปแล้ว" };
  revalidatePage("/admin/discounts");
  return { ok: true };
}
