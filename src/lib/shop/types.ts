import type { Database } from "../supabase/database.types";

export type ProductRow = Database["public"]["Tables"]["shop_products"]["Row"];

export type QuoteLine = {
  slug: string;
  title: string;
  kind: string;
  character_type: string | null;
  image_path: string | null;
  unit_price_satang: number;
  quantity: number;
  available: number;
  ok: boolean;
  line_total_satang: number;
};

/** What shop_quote returns. Totals count only the lines that are ok. */
export type Quote = {
  error: "invalid_items" | null;
  lines: QuoteLine[];
  missing: string[];
  subtotal_satang: number;
  discount_satang: number;
  total_satang: number;
  code: string | null;
  code_error: "invalid_code" | "login_required" | null;
};

export type CheckoutResult =
  | { ok: true; url: string; orderId: string }
  | {
      ok: false;
      reason:
        | "not_ready"
        | "empty"
        | "not_signed_in"
        | "invalid_code"
        | "unavailable"
        | "too_many_pending"
        | "stripe_error"
        | "error";
    };

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const int = (v: unknown): number | null =>
  typeof v === "number" && Number.isInteger(v) ? v : null;
const text = (v: unknown): string | null => (typeof v === "string" ? v : null);

/** Checks the JSON from shop_quote before the page trusts it. */
export function parseQuote(raw: unknown): Quote | null {
  if (!isObject(raw) || !Array.isArray(raw.lines)) return null;
  const subtotal = int(raw.subtotal_satang);
  const discount = int(raw.discount_satang);
  const total = int(raw.total_satang);
  if (subtotal === null || discount === null || total === null) return null;
  const lines: QuoteLine[] = [];
  for (const line of raw.lines) {
    if (!isObject(line)) return null;
    const unit = int(line.unit_price_satang);
    const quantity = int(line.quantity);
    const available = int(line.available);
    const lineTotal = int(line.line_total_satang);
    const slug = text(line.slug);
    const title = text(line.title);
    if (
      slug === null ||
      title === null ||
      unit === null ||
      quantity === null ||
      available === null ||
      lineTotal === null ||
      typeof line.ok !== "boolean"
    ) {
      return null;
    }
    lines.push({
      slug,
      title,
      kind: text(line.kind) ?? "",
      character_type: text(line.character_type),
      image_path: text(line.image_path),
      unit_price_satang: unit,
      quantity,
      available,
      ok: line.ok,
      line_total_satang: lineTotal,
    });
  }
  return {
    error: raw.error === "invalid_items" ? "invalid_items" : null,
    lines,
    missing: Array.isArray(raw.missing)
      ? raw.missing.filter((s): s is string => typeof s === "string")
      : [],
    subtotal_satang: subtotal,
    discount_satang: discount,
    total_satang: total,
    code: text(raw.code),
    code_error:
      raw.code_error === "invalid_code" || raw.code_error === "login_required"
        ? raw.code_error
        : null,
  };
}
