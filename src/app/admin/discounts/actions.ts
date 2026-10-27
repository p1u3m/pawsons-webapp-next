"use server";

import { revalidatePath } from "next/cache";
import { getAdmin } from "@/lib/admin/auth";
import { parseDiscountInput } from "@/lib/admin/discount-input";
import { NO_ACCESS, dbErrorMessage, textField, type FormState } from "@/lib/admin/form";

export async function createDiscount(_prev: FormState, form: FormData): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: NO_ACCESS };
  const parsed = parseDiscountInput(form);
  if (!parsed.ok) return { error: parsed.error };
  const { error } = await admin.supabase.from("discount_codes").insert(parsed.value);
  if (error) return { error: error.code === "23505" ? "มีโค้ดนี้แล้ว" : dbErrorMessage(error) };
  revalidatePath("/admin/discounts");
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
  const uses = textField(form, "max_uses");
  const expires = textField(form, "expires");
  if (uses && !/^[1-9]\d{0,5}$/.test(uses))
    return { error: "จำนวนครั้งต้องเป็นจำนวนเต็มตั้งแต่ 1" };
  if (expires && !/^\d{4}-\d{2}-\d{2}$/.test(expires)) return { error: "วันหมดอายุไม่ถูกต้อง" };
  const { error } = await admin.supabase
    .from("discount_codes")
    .update({
      max_uses: uses ? Number(uses) : null,
      expires_at: expires ? `${expires}T23:59:59+07:00` : null,
    })
    .eq("id", id);
  if (error) return { error: dbErrorMessage(error) };
  revalidatePath("/admin/discounts");
  return { ok: true, message: "บันทึกแล้ว" };
}

export async function setDiscountActive(id: string, active: boolean): Promise<{ error?: string }> {
  const admin = await getAdmin();
  if (!admin) return { error: NO_ACCESS };
  const { error } = await admin.supabase.from("discount_codes").update({ active }).eq("id", id);
  if (error) return { error: dbErrorMessage(error) };
  revalidatePath("/admin/discounts");
  return {};
}

/** Only a code nobody has used can go (the database refuses the rest); a used one is switched off. */
export async function deleteDiscount(id: string): Promise<{ error?: string }> {
  const admin = await getAdmin();
  if (!admin) return { error: NO_ACCESS };
  const { data, error } = await admin.supabase
    .from("discount_codes")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) return { error: dbErrorMessage(error) };
  if (!data?.length) return { error: "โค้ดนี้เคยถูกใช้แล้ว จึงลบไม่ได้ ปิดใช้แทนได้" };
  revalidatePath("/admin/discounts");
  return {};
}
