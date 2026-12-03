"use server";

import { revalidatePage } from "@/lib/i18n/revalidate";
import { getAdmin } from "@/lib/admin/auth";
import { NO_ACCESS, type FormState } from "@/lib/admin/form";

const ROLE_ERRORS: Record<string, string> = {
  own_role: "เปลี่ยนบทบาทของตัวเองไม่ได้ ให้แอดมินคนอื่นเปลี่ยนให้",
  invalid_role: "บทบาทไม่ถูกต้อง",
  not_found: "ไม่พบสมาชิกคนนี้",
  forbidden: NO_ACCESS,
};

export async function setRole(
  userId: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: NO_ACCESS };
  const role = form.get("role");
  if (role !== "user" && role !== "admin") return { error: ROLE_ERRORS.invalid_role };
  const { error } = await admin.supabase.rpc("admin_set_role", { p_user: userId, p_role: role });
  if (error) return { error: ROLE_ERRORS[error.message] ?? "บันทึกไม่สำเร็จ ลองอีกครั้ง" };
  revalidatePage("/admin/members");
  return { ok: true, message: "บันทึกแล้ว" };
}
