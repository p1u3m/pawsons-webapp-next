import { LOCALE, type Lang } from "@/lib/i18n/lang";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** An order id from a URL, or null for anything that is not a UUID. */
export function parseOrderId(raw: string): string | null {
  return UUID.test(raw) ? raw.toLowerCase() : null;
}

const STATUS: Record<string, string> = {
  pending: "รอชำระเงิน",
  paid: "ชำระเงินแล้ว",
  canceled: "ยกเลิกแล้ว",
  refunded: "คืนเงินแล้ว",
};

const STATUS_EN: Record<string, string> = {
  pending: "Waiting for payment",
  paid: "Paid",
  canceled: "Cancelled",
  refunded: "Refunded",
};

export function statusLabel(
  status: string,
  fulfillment?: string | null,
  lang: Lang = "th",
): string {
  const en = lang === "en";
  if (status === "paid" && fulfillment === "shipped") return en ? "Shipped" : "จัดส่งแล้ว";
  return (en ? STATUS_EN : STATUS)[status] ?? status;
}

export function shortOrderId(id: string): string {
  return id.slice(0, 8).toUpperCase();
}

const EVENTS: Record<string, string> = {
  created: "สร้างออเดอร์",
  paid: "ชำระเงินแล้ว",
  canceled: "ยกเลิกออเดอร์",
  shipped: "จัดส่งแล้ว",
  refunded: "คืนเงินแล้ว",
};

const EVENTS_EN: Record<string, string> = {
  created: "Order placed",
  paid: "Paid",
  canceled: "Order cancelled",
  shipped: "Shipped",
  refunded: "Refunded",
};

/** The name of an order event. Events that are only for the shop's own checks return null. */
export function eventLabel(kind: string, lang: Lang = "th"): string | null {
  return (lang === "en" ? EVENTS_EN : EVENTS)[kind] ?? null;
}

export function formatDateTime(iso: string, lang: Lang = "th"): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(LOCALE[lang], {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Bangkok",
  }).format(date);
}

const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

/** The saved shipping address as lines to print. */
export function addressLines(raw: unknown): string[] {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return [];
  const a = raw as Record<string, unknown>;
  const place = [text(a.city), text(a.state), text(a.postal_code)].filter(Boolean).join(" ");
  const country = text(a.country);
  return [
    text(a.line1),
    text(a.line2),
    place || null,
    country && country !== "TH" ? country : null,
  ].filter((line): line is string => line !== null);
}

/** A pending order is cancelled by itself this long after it was made (the Stripe page lives a minute longer). */
const PAY_WITHIN_MINUTES = 30;

/** The "pay by" line for a pending order, or null when the date is unreadable. */
export function paymentDeadlineNote(
  createdAtIso: string,
  now: Date = new Date(),
  lang: Lang = "th",
): string | null {
  const en = lang === "en";
  const created = new Date(createdAtIso).getTime();
  if (Number.isNaN(created)) return null;
  const deadline = created + PAY_WITHIN_MINUTES * 60_000;
  const left = deadline - now.getTime();
  if (left <= 0)
    return en
      ? "The time to pay is up. This order is being cancelled automatically."
      : "หมดเวลาชำระแล้ว ระบบกำลังยกเลิกออเดอร์นี้ให้อัตโนมัติ";
  const time = new Intl.DateTimeFormat("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Bangkok",
  }).format(new Date(deadline));
  const minutes = Math.ceil(left / 60_000);
  if (en)
    return `Pay by ${time} (about ${minutes} min left). After that the order is cancelled automatically.`;
  return `ชำระภายใน ${time} น. (อีกประมาณ ${minutes} นาที) หลังจากนั้นออเดอร์จะถูกยกเลิกให้อัตโนมัติ`;
}

/** How many orders "my orders" shows on one page. */
export const ORDERS_PER_PAGE = 20;

/** The `page` of a list from the URL: a whole number from 1 to 10000, otherwise 1. */
export function parseListPage(raw: string | string[] | undefined): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || !/^[0-9]{1,5}$/.test(value)) return 1;
  const page = Number(value);
  return page >= 1 && page <= 10_000 ? page : 1;
}
