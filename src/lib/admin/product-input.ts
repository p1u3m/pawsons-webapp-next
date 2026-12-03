import { characters } from "@/lib/data";
import { KINDS } from "@/lib/shop/kinds";
import { textField } from "./form";

export type ProductInput = {
  slug?: string;
  title: string;
  description: string;
  /** English for the site in English; null shows the Thai. */
  title_en: string | null;
  description_en: string | null;
  kind: string;
  character_type: string | null;
  price_satang: number;
  stock_qty: number;
  sort_order: number;
  active: boolean;
  image_path: string | null;
  extra: string[];
};

export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

const SLUG = /^[a-z0-9][a-z0-9-]{0,59}$/;
const RESERVED = new Set(["cart", "orders", "order-result"]);
const BAHT = /^\d{1,6}(\.\d{1,2})?$/;
const WHOLE = /^-?\d{1,5}$/;
const PATH = /^[a-z0-9][a-z0-9/._-]{2,199}$/i;

/** "59" or "59.50" baht as whole satang, or null when it is not a price. */
export function bahtToSatang(raw: string | null): number | null {
  if (!raw || !BAHT.test(raw)) return null;
  const [baht, satang = ""] = raw.split(".");
  return Number(baht) * 100 + Number(satang.padEnd(2, "0"));
}

/** The product form, checked against the same limits as the shop_products table. */
export function parseProductInput(
  form: FormData,
  { isNew }: { isNew: boolean },
): Parsed<ProductInput> {
  const fail = (error: string) => ({ ok: false as const, error });

  const slug = textField(form, "slug")?.toLowerCase() ?? "";
  if (isNew && (!SLUG.test(slug) || RESERVED.has(slug))) {
    return fail("ชื่อในลิงก์ใช้ได้เฉพาะ a-z, 0-9 และ - (ไม่เกิน 60 ตัว)");
  }
  const title = textField(form, "title") ?? "";
  if (!title || title.length > 80) return fail("ใส่ชื่อสินค้า (ไม่เกิน 80 ตัวอักษร)");
  const description = textField(form, "description") ?? "";
  if (description.length > 2000) return fail("คำอธิบายยาวเกิน 2,000 ตัวอักษร");
  const titleEn = textField(form, "title_en") || null;
  if (titleEn && titleEn.length > 80) return fail("ชื่อภาษาอังกฤษยาวเกิน 80 ตัวอักษร");
  const descriptionEn = textField(form, "description_en") || null;
  if (descriptionEn && descriptionEn.length > 2000)
    return fail("คำอธิบายภาษาอังกฤษยาวเกิน 2,000 ตัวอักษร");
  const kind = textField(form, "kind") ?? "";
  if (!KINDS.some((k) => k.value === kind)) return fail("เลือกหมวดสินค้า");
  const rawType = textField(form, "character_type")?.toUpperCase() ?? null;
  if (rawType && !characters.some((c) => c.type === rawType)) return fail("เลือกตัวละครจากรายการ");

  const price = bahtToSatang(textField(form, "price"));
  if (price === null || price < 1000 || price > 10_000_000) {
    return fail("ราคาต้องอยู่ระหว่าง 10 ถึง 100,000 บาท");
  }
  const stockRaw = textField(form, "stock") ?? "";
  const stock = Number(stockRaw);
  if (!WHOLE.test(stockRaw) || stock < 0) return fail("สต็อกต้องเป็นจำนวนเต็มตั้งแต่ 0");
  const sortRaw = textField(form, "sort_order") ?? "100";
  if (!WHOLE.test(sortRaw)) return fail("ลำดับต้องเป็นจำนวนเต็ม");

  const image = textField(form, "image_path");
  const extra = form
    .getAll("extra")
    .flatMap((v) => (typeof v === "string" && v.trim() ? [v.trim()] : []));
  if ((image && !PATH.test(image)) || extra.some((p) => !PATH.test(p)))
    return fail("รูปไม่ถูกต้อง");
  if (extra.length > 5) return fail("รูปเพิ่มเติมได้ไม่เกิน 5 รูป");

  return {
    ok: true,
    value: {
      ...(isNew ? { slug } : {}),
      title,
      description,
      title_en: titleEn,
      description_en: descriptionEn,
      kind,
      character_type: rawType,
      price_satang: price,
      stock_qty: stock,
      sort_order: Number(sortRaw),
      active: form.get("active") === "on",
      image_path: image,
      extra,
    },
  };
}
