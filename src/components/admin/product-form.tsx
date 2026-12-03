"use client";

import { saveProduct } from "@/app/[lang]/admin/products/actions";
import { characters } from "@/lib/data";
import { KINDS } from "@/lib/shop/kinds";
import {
  AdminSelect,
  FormNotice,
  SaveBar,
  SavePanel,
  adminButton,
  adminHint,
  adminInput,
  adminLabel,
  editorGrid,
  editorSection,
  editorSide,
  sectionTitle,
} from "./admin-ui";
import { ImageUpload, PICTURE_HINT } from "./image-upload";
import { useAdminForm } from "./use-admin-form";

export type ProductFormValues = {
  slug: string;
  title: string;
  description: string;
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

const EXTRA_SLOTS = 5;

/**
 * One product. Wide screens: what the product is and its pictures on the left; whether it is on
 * sale, its price and stock, where it is filed, and Save in a panel on the right that stays in
 * view. Phones: one column with Save in a bar at the bottom.
 */
export function ProductForm({
  product,
  saved = false,
}: {
  /** Null for a new product. */
  product: ProductFormValues | null;
  saved?: boolean;
}) {
  const { state, form, pending, markChanged } = useAdminForm(
    saveProduct.bind(null, product?.slug ?? null),
    saved ? { ok: true, message: "บันทึกแล้ว" } : {},
    { guardLeave: true },
  );
  const folder = product ? { folder: product.slug } : { folderField: "slug" };
  const buttons = (
    <>
      <button type="submit" disabled={pending} className={adminButton()}>
        {pending ? "กำลังบันทึก…" : "บันทึก"}
      </button>
      {product ? (
        <a href={`/shop/${product.slug}`} target="_blank" className={adminButton("secondary")}>
          ดูหน้าร้าน
        </a>
      ) : null}
    </>
  );

  return (
    <form {...form} className={`${editorGrid} max-lg:pb-24`}>
      <div className="grid min-w-0 gap-4">
        <section className={editorSection}>
          <h2 id="product-details" className={sectionTitle}>
            รายละเอียด
          </h2>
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
          {product ? null : (
            <label className={adminLabel}>
              ชื่อในลิงก์
              <div className="flex min-w-0 items-center rounded-tile border border-line-strong bg-paper-soft focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink">
                <span className="shrink-0 pl-3 text-body-sm font-normal text-ink-muted">
                  /shop/
                </span>
                <input
                  name="slug"
                  required
                  maxLength={60}
                  pattern="[a-z0-9][a-z0-9\-]{0,59}"
                  placeholder="kumo-mug"
                  className="min-h-11 w-full min-w-0 rounded-r-tile bg-cream px-2 py-2 text-body-sm text-ink outline-none placeholder:text-ink-faint"
                />
              </div>
              <span className={adminHint}>a-z, 0-9 และ - เท่านั้น ตั้งแล้วเปลี่ยนไม่ได้</span>
            </label>
          )}
          <label className={adminLabel}>
            คำอธิบาย
            <textarea
              name="description"
              rows={5}
              maxLength={2000}
              defaultValue={product?.description}
              className={adminInput}
            />
          </label>
          <label className={adminLabel}>
            ชื่อภาษาอังกฤษ
            <input
              name="title_en"
              lang="en"
              maxLength={80}
              defaultValue={product?.title_en ?? ""}
              className={adminInput}
            />
            <span className={adminHint}>เว้นว่างได้ หน้าเว็บภาษาอังกฤษจะแสดงชื่อภาษาไทยแทน</span>
          </label>
          <label className={adminLabel}>
            รายละเอียดภาษาอังกฤษ
            <textarea
              name="description_en"
              lang="en"
              rows={4}
              maxLength={2000}
              defaultValue={product?.description_en ?? ""}
              className={adminInput}
            />
          </label>
        </section>

        <section className={editorSection}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="product-pictures" className={sectionTitle}>
              รูปสินค้า
            </h2>
            <span className={adminHint}>รูปแรกขึ้นในร้าน · {PICTURE_HINT}</span>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            <ImageUpload
              bucket="shop-product-images"
              name="image_path"
              label="รูปหลัก"
              eager
              defaultValue={product?.image_path ?? null}
              onChange={markChanged}
              {...folder}
            />
            {Array.from({ length: EXTRA_SLOTS }, (_, i) => (
              <ImageUpload
                key={i}
                bucket="shop-product-images"
                name="extra"
                label={`รูปที่ ${i + 2}`}
                defaultValue={product?.extra[i] ?? null}
                onChange={markChanged}
                {...folder}
              />
            ))}
          </div>
        </section>
      </div>

      <aside className={editorSide}>
        <SavePanel notice={<FormNotice state={state} />}>{buttons}</SavePanel>

        <section className={editorSection}>
          <h2 id="product-sale" className={sectionTitle}>
            การขาย
          </h2>
          <label className="flex min-h-11 items-start gap-3 text-body-sm font-semibold">
            <input
              type="checkbox"
              name="active"
              defaultChecked={product?.active ?? true}
              className="mt-0.5 size-5 shrink-0 accent-ink"
            />
            <span className="grid gap-0.5">
              เปิดขาย
              <span className={adminHint}>ปิดแล้วสินค้าหายจากร้าน แต่ออเดอร์เก่ายังอยู่</span>
            </span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={adminLabel}>
              ราคา (บาท)
              <input
                name="price"
                required
                inputMode="decimal"
                defaultValue={product ? String(product.price_satang / 100) : ""}
                className={`${adminInput} tabular-nums`}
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
                className={`${adminInput} tabular-nums`}
              />
            </label>
          </div>
        </section>

        <section className={editorSection}>
          <h2 id="product-filing" className={sectionTitle}>
            จัดหมวด
          </h2>
          <label className={adminLabel}>
            หมวด
            <AdminSelect name="kind" required defaultValue={product?.kind ?? ""}>
              <option value="" disabled>
                เลือกหมวด
              </option>
              {KINDS.map((kind) => (
                <option key={kind.value} value={kind.value}>
                  {kind.label}
                </option>
              ))}
            </AdminSelect>
          </label>
          <label className={adminLabel}>
            ตัวละคร
            <AdminSelect name="character_type" defaultValue={product?.character_type ?? ""}>
              <option value="">ไม่ระบุ</option>
              {characters.map((c) => (
                <option key={c.type} value={c.type}>
                  {c.type} · {c.name}
                </option>
              ))}
            </AdminSelect>
          </label>
          <label className={adminLabel}>
            ลำดับในร้าน
            <input
              name="sort_order"
              type="number"
              step={1}
              defaultValue={product?.sort_order ?? 100}
              className={`${adminInput} tabular-nums`}
            />
            <span className={adminHint}>เลขน้อยขึ้นก่อน</span>
          </label>
        </section>
      </aside>

      <SaveBar notice={<FormNotice state={state} />}>{buttons}</SaveBar>
    </form>
  );
}
