import type { BadgeTone } from "@/components/admin/admin-ui";

export const ORDER_FILTERS = [
  { value: "to_ship", label: "รอจัดส่ง" },
  { value: "pending", label: "รอชำระ" },
  { value: "paid", label: "ชำระแล้ว" },
  { value: "canceled", label: "ยกเลิก" },
  { value: "refunded", label: "คืนเงิน" },
  { value: "all", label: "ทั้งหมด" },
] as const;
export type OrderFilter = (typeof ORDER_FILTERS)[number]["value"];

export function parseOrderFilter(raw: string): OrderFilter {
  return ORDER_FILTERS.some((f) => f.value === raw) ? (raw as OrderFilter) : "to_ship";
}

/** What the admin needs to know about an order at a glance. */
export function orderBadge(
  status: string,
  fulfillment: string,
): { tone: BadgeTone; label: string } {
  if (status === "pending") return { tone: "amber", label: "รอชำระเงิน" };
  if (status === "canceled") return { tone: "neutral", label: "ยกเลิกแล้ว" };
  if (status === "refunded") return { tone: "danger", label: "คืนเงินแล้ว" };
  if (status === "paid" && fulfillment === "shipped") return { tone: "green", label: "จัดส่งแล้ว" };
  if (status === "paid") return { tone: "blue", label: "รอจัดส่ง" };
  return { tone: "neutral", label: status };
}

const EVENTS: Record<string, string> = {
  created: "สร้างออเดอร์",
  paid: "ชำระเงินแล้ว",
  canceled: "ยกเลิกออเดอร์",
  shipped: "จัดส่งแล้ว",
  tracking_updated: "แก้ข้อมูลพัสดุ",
  refunded: "คืนเงินแล้ว",
};
const ACTORS: Record<string, string> = {
  customer: "ลูกค้า",
  admin: "แอดมิน",
  system: "ระบบ",
  stripe: "Stripe",
  expiry: "หมดเวลาชำระ",
};

/** Every event of an order, with who did it, for the admin history. */
export function adminEventLabel(kind: string, actor: string): string {
  const who = ACTORS[actor] ?? actor;
  return `${EVENTS[kind] ?? kind} (${who})`;
}

const SHIP_ERRORS: Record<string, string> = {
  not_paid: "ออเดอร์นี้ยังไม่ได้ชำระเงิน จึงจัดส่งไม่ได้",
  tracking_required: "ใส่เลขพัสดุก่อน (ไม่เกิน 60 ตัวอักษร)",
  forbidden: "ไม่มีสิทธิ์ทำรายการนี้",
};
export function shipErrorMessage(message: string | undefined): string {
  return (message && SHIP_ERRORS[message]) || "บันทึกไม่สำเร็จ ลองอีกครั้ง";
}

/**
 * What a list filter and search mean as column conditions, shared by the order list and its
 * CSV export so the file always holds exactly what the list shows.
 */
export function orderConditions(status: OrderFilter, q: string) {
  const search = q.replace(/[%_,()\\]/g, " ").trim();
  return {
    status: status === "to_ship" ? "paid" : status === "all" ? null : status,
    fulfillment: status === "to_ship" ? "unfulfilled" : null,
    or: search ? `email.ilike.%${search}%,customer_name.ilike.%${search}%` : null,
    // Waiting orders oldest first (who has waited longest); everything else newest first.
    oldestFirst: status === "to_ship",
  };
}
