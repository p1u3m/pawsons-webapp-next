import type { Lang } from "@/lib/i18n/lang";
import type { CheckoutResult } from "./types";

type Reason = Extract<CheckoutResult, { ok: false }>["reason"];

/** What to tell the shopper when checkout could not start. Nothing has been charged in any of these. */
export function checkoutMessage(reason: Reason, lang: Lang = "th"): string {
  return lang === "en" ? EN[reason] : thai(reason);
}

const EN: Record<Reason, string> = {
  not_ready: "Payments are not open yet. Please come back later.",
  empty: "Your cart is empty. Pick something first.",
  not_signed_in: "Please sign in before you pay.",
  invalid_code: "This discount code no longer works. It may have expired or been used up.",
  unavailable: "Some items sold out or ran short. Your cart was updated, so please check it again.",
  too_many_pending:
    "You already have several orders waiting for payment. Cancel or pay one of them in My orders first.",
  stripe_error: "The payment page did not open. Nothing was charged. Please try again.",
  error: "Something went wrong. Please try again.",
};

function thai(reason: Reason): string {
  switch (reason) {
    case "not_ready":
      return "ตอนนี้ยังไม่เปิดรับชำระเงิน ลองแวะมาใหม่ภายหลังนะ";
    case "empty":
      return "ตะกร้ายังว่างอยู่ ลองเลือกของก่อนนะ";
    case "not_signed_in":
      return "เข้าสู่ระบบก่อนชำระเงินนะ";
    case "invalid_code":
      return "โค้ดส่วนลดใช้ไม่ได้แล้ว อาจหมดอายุหรือใช้ครบแล้ว";
    case "unavailable":
      return "มีของบางชิ้นหมดหรือเหลือไม่พอ ตะกร้าถูกปรับให้แล้ว ลองตรวจอีกครั้งนะ";
    case "too_many_pending":
      return "มีออเดอร์ที่รอชำระอยู่หลายรายการแล้ว ยกเลิกหรือชำระรายการเดิมที่หน้าออเดอร์ของฉันก่อนนะ";
    case "stripe_error":
      return "เปิดหน้าชำระเงินไม่สำเร็จ ยังไม่ได้ตัดเงิน ลองอีกครั้งได้เลย";
    default:
      return "มีบางอย่างสะดุด ลองอีกครั้งนะ";
  }
}
