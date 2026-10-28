/**
 * What every admin Server Action answers, a form's or a button's: `{ ok, message? }` when it
 * worked, `{ error }` with a Thai message when it did not. `{}` is a form that was not sent yet.
 */
export type FormState = { ok?: boolean; error?: string; message?: string };

export const NO_ACCESS = "ไม่มีสิทธิ์ทำรายการนี้";

/** A Thai message for a failed database write. */
export function dbErrorMessage(error: { code?: string; message?: string } | null): string {
  switch (error?.code) {
    case "23505":
      return "มีข้อมูลนี้อยู่แล้ว";
    case "23514":
      return "ค่าบางช่องไม่ถูกต้อง ลองตรวจอีกครั้ง";
    case "23503":
      return "ข้อมูลนี้ถูกใช้อยู่ จึงลบไม่ได้";
    case "42501":
      return NO_ACCESS;
    default:
      return "บันทึกไม่สำเร็จ ลองอีกครั้ง";
  }
}

/** A trimmed text field, or null when it is empty. */
export function textField(form: FormData, name: string): string | null {
  const value = form.get(name);
  return typeof value === "string" && value.trim() ? value.trim() : null;
}
