"use client";

import { saveProduct } from "@/app/admin/products/actions";
import { characters } from "@/lib/data";
import { KINDS } from "@/lib/shop/kinds";
import { Notice, adminButton, adminCard, adminHint, adminInput, adminLabel } from "./admin-ui";
import { ImageUpload } from "./image-upload";
import { useAdminForm } from "./use-admin-form";

export type ProductFormValues = {
  slug: string;
  title: string;
  description: string;
  kind: string;
  character_type: string | null;
  price_satang: number;
  stock_qty: number;
  sort_order: number;
  active: boolean;
  image_path: string | null;
  extra: string[];
};

const EXTRA_SLOTS = 5;

export function ProductForm({
  product,
  saved = false,
}: {
  /** Null for a new product. */
  product: ProductFormValues | null;
  saved?: boolean;
}) {
  const { state, onSubmit, pending } = useAdminForm(
    saveProduct.bind(null, product?.slug ?? null),
    saved ? { ok: true, message: "บันทึกแล้ว" } : {},
  );
  const section = `${adminCard} grid gap-4`;

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <section className={section}>
        <div className="grid gap-4 md:grid-cols-2">
          {product ? (
            <p className={adminLabel}>
              ชื่อในลิงก์
              <span className="font-normal text-ink-muted">/shop/{product.slug}</span>
            </p>
          ) : (
            <label className={adminLabel}>
              ชื่อในลิงก์
              <input
                name="slug"
                required
                maxLength={60}
                pattern="[a-z0-9][a-z0-9\-]{0,59}"
                placeholder="เช่น kumo-mug"
                className={adminInput}
              />
              <span className={adminHint}>a-z, 0-9 และ - เท่านั้น ตั้งแล้วเปลี่ยนไม่ได้</span>
            </label>
          )}
          <label className={adminLabel}>
            ชื่อสินค้า
            <input
              name="title"
              required
              maxLength={80}
              defaultValue={product?.title}
              className={adminInput}
            />
          </label>
          <label className={adminLabel}>
            หมวด
            <select name="kind" required defaultValue={product?.kind ?? ""} className={adminInput}>
              <option value="" disabled>
                เลือกหมวด
              </option>
              {KINDS.map((kind) => (
                <option key={kind.value} value={kind.value}>
                  {kind.label}
                </option>
              ))}
            </select>
          </label>
          <label className={adminLabel}>
            ตัวละคร
            <select
              name="character_type"
              defaultValue={product?.character_type ?? ""}
              className={adminInput}
            >
              <option value="">ไม่ระบุ</option>
              {characters.map((c) => (
                <option key={c.type} value={c.type}>
                  {c.type} · {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className={adminLabel}>
          คำอธิบาย
          <textarea
            name="description"
            rows={4}
            maxLength={2000}
            defaultValue={product?.description}
            className={adminInput}
          />
        </label>
      </section>

      <section className={section}>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className={adminLabel}>
            ราคา (บาท)
            <input
              name="price"
              required
              inputMode="decimal"
              defaultValue={product ? String(product.price_satang / 100) : ""}
              className={adminInput}
            />
          </label>
          <label className={adminLabel}>
            สต็อก
            <input
              name="stock"
              type="number"
              required
              min={0}
              max={99999}
              step={1}
              defaultValue={product?.stock_qty ?? 0}
              className={adminInput}
            />
          </label>
          <label className={adminLabel}>
            ลำดับ
            <input
              name="sort_order"
              type="number"
              step={1}
              defaultValue={product?.sort_order ?? 100}
              className={adminInput}
            />
            <span className={adminHint}>เลขน้อยขึ้นก่อน</span>
          </label>
        </div>
        <label className="flex min-h-11 items-center gap-3 text-body-sm font-semibold">
          <input
            type="checkbox"
            name="active"
            defaultChecked={product?.active ?? true}
            className="size-5 accent-ink"
          />
          เปิดขาย (ปิดแล้วสินค้าจะหายจากร้าน แต่ออเดอร์เก่ายังอยู่)
        </label>
      </section>

      <section className={section}>
        <ImageUpload
          bucket="shop-product-images"
          name="image_path"
          label="รูปหลัก"
          defaultValue={product?.image_path ?? null}
          folder={product?.slug}
          folderField={product ? undefined : "slug"}
        />
        <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: EXTRA_SLOTS }, (_, i) => (
            <ImageUpload
              key={i}
              bucket="shop-product-images"
              name="extra"
              label={`รูปเพิ่มเติม ${i + 1}`}
              defaultValue={product?.extra[i] ?? null}
              folder={product?.slug}
              folderField={product ? undefined : "slug"}
            />
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={adminButton()}>
          {pending ? "กำลังบันทึก…" : "บันทึก"}
        </button>
        {product ? (
          <a href={`/shop/${product.slug}`} target="_blank" className={adminButton("secondary")}>
            ดูหน้าร้าน
          </a>
        ) : null}
      </div>
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}
      {state.ok ? <Notice tone="ok">{state.message}</Notice> : null}
    </form>
  );
}
