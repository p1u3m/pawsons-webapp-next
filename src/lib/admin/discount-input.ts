import { parseCode } from "@/lib/shop/discounts";
import { textField } from "./form";
import { bahtToSatang, type Parsed } from "./product-input";

export type DiscountLimits = {
  max_uses: number | null;
  expires_at: string | null;
};

export type DiscountInput = DiscountLimits & {
  code: string;
  kind: "percent" | "amount";
  value: number;
};

/**
 * How many times a code may be used and its last day, from a new code or an edit. Blank means
 * no limit; the code works through the whole of its last day, Thai time.
 */
export function parseDiscountLimits(form: FormData): Parsed<DiscountLimits> {
  const rawUses = textField(form, "max_uses");
  if (rawUses && !/^[1-9]\d{0,5}$/.test(rawUses)) {
    return { ok: false, error: "จำนวนครั้งต้องเป็นจำนวนเต็มตั้งแต่ 1" };
  }
  const rawExpires = textField(form, "expires");
  if (rawExpires && !/^\d{4}-\d{2}-\d{2}$/.test(rawExpires)) {
    return { ok: false, error: "วันหมดอายุไม่ถูกต้อง" };
  }
  return {
    ok: true,
    value: {
      max_uses: rawUses ? Number(rawUses) : null,
      expires_at: rawExpires ? `${rawExpires}T23:59:59+07:00` : null,
    },
  };
}

/** The new-code form. An amount is typed in baht and kept in satang, like every price. */
export function parseDiscountInput(form: FormData): Parsed<DiscountInput> {
  const fail = (error: string) => ({ ok: false as const, error });

  const code = parseCode(textField(form, "code") ?? "");
  if (code.kind !== "ok") return fail("โค้ดใช้ได้เฉพาะ A-Z, 0-9, _ และ - ยาว 3 ถึง 32 ตัว");
  const kind = textField(form, "kind");
  if (kind !== "percent" && kind !== "amount") return fail("เลือกชนิดส่วนลด");

  const rawValue = textField(form, "value");
  let value: number | null;
  if (kind === "percent") {
    value = rawValue && /^\d{1,3}$/.test(rawValue) ? Number(rawValue) : null;
    if (value === null || value < 1 || value > 100) return fail("เปอร์เซ็นต์ต้องเป็น 1 ถึง 100");
  } else {
    value = bahtToSatang(rawValue);
    if (value === null || value < 100) return fail("ส่วนลดต้องอย่างน้อย 1 บาท");
  }

  const limits = parseDiscountLimits(form);
  if (!limits.ok) return limits;
  return { ok: true, value: { code: code.code, kind, value, ...limits.value } };
}
