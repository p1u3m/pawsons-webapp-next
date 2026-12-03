"use server";

import { revalidatePage } from "@/lib/i18n/revalidate";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin/auth";
import { droppedPaths, removeUnusedProductImages } from "@/lib/admin/images";
import { NO_ACCESS, dbErrorMessage, type FormState } from "@/lib/admin/form";
import { parseProductInput } from "@/lib/admin/product-input";

function revalidateProduct(slug: string, characterType: string | null) {
  revalidatePage("/admin");
  revalidatePage("/admin/products");
  revalidatePage(`/admin/products/${slug}`);
  revalidatePage("/shop");
  revalidatePage(`/shop/${slug}`);
  if (characterType) revalidatePage(`/characters/${characterType.toLowerCase()}`);
}

/** Creates a product (slug null) or saves an existing one, with its extra pictures 1 to 5. */
export async function saveProduct(
  slug: string | null,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: NO_ACCESS };
  const parsed = parseProductInput(form, { isNew: slug === null });
  if (!parsed.ok) return { error: parsed.error };
  const { extra, slug: newSlug, ...fields } = parsed.value;
  const { supabase } = admin;

  const target = slug ?? newSlug!;
  // The pictures before this save, so the files it drops can be removed afterwards.
  const before: (string | null)[] = [];
  if (slug !== null) {
    const [{ data: row }, { data: rows }] = await Promise.all([
      supabase.from("shop_products").select("image_path").eq("slug", slug).maybeSingle(),
      supabase.from("shop_product_images").select("path").eq("product_slug", slug),
    ]);
    before.push(row?.image_path ?? null, ...(rows ?? []).map((r) => r.path));
  }
  if (slug === null) {
    const { error } = await supabase.from("shop_products").insert({ slug: target, ...fields });
    if (error) {
      return {
        error: error.code === "23505" ? "มีสินค้าที่ใช้ชื่อในลิงก์นี้แล้ว" : dbErrorMessage(error),
      };
    }
  } else {
    const { data, error } = await supabase
      .from("shop_products")
      .update(fields)
      .eq("slug", target)
      .select("slug");
    if (error) return { error: dbErrorMessage(error) };
    if (!data?.length) return { error: "ไม่พบสินค้านี้" };
  }

  // Extra pictures: replace the set, numbered in the order of the form.
  const { error: clearError } = await supabase
    .from("shop_product_images")
    .delete()
    .eq("product_slug", target);
  const { error: imagesError } = extra.length
    ? await supabase
        .from("shop_product_images")
        .insert(extra.map((path, i) => ({ product_slug: target, path, sort_order: i + 1 })))
    : { error: null };
  revalidateProduct(target, fields.character_type);
  if (clearError || imagesError)
    return { error: "บันทึกสินค้าแล้ว แต่บันทึกรูปเพิ่มเติมไม่สำเร็จ" };
  await removeUnusedProductImages(supabase, droppedPaths(before, [fields.image_path, ...extra]));

  if (slug === null) redirect(`/admin/products/${target}?saved=1`);
  return { ok: true, message: "บันทึกแล้ว" };
}

/** Sets the stock of one product from the product list. */
export async function setStock(slug: string, _prev: FormState, form: FormData): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: NO_ACCESS };
  const raw = String(form.get("stock") ?? "").trim();
  if (!/^\d{1,5}$/.test(raw)) return { error: "สต็อกต้องเป็นจำนวนเต็มตั้งแต่ 0" };
  const { data, error } = await admin.supabase
    .from("shop_products")
    .update({ stock_qty: Number(raw) })
    .eq("slug", slug)
    .select("character_type");
  if (error) return { error: dbErrorMessage(error) };
  if (!data?.length) return { error: "ไม่พบสินค้านี้" };
  revalidateProduct(slug, data[0].character_type);
  return { ok: true, message: "บันทึกแล้ว" };
}

/**
 * Deletes a product and its picture files. Orders keep their own copy of each line, so their
 * history and totals stay; the extra picture rows go with the product (on delete cascade).
 */
export async function deleteProduct(slug: string): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: NO_ACCESS };
  const { supabase } = admin;
  const [{ data: row }, { data: rows }] = await Promise.all([
    supabase
      .from("shop_products")
      .select("image_path,character_type")
      .eq("slug", slug)
      .maybeSingle(),
    supabase.from("shop_product_images").select("path").eq("product_slug", slug),
  ]);
  if (!row) return { error: "ไม่พบสินค้านี้ อาจถูกลบไปแล้ว" };
  const { data, error } = await supabase
    .from("shop_products")
    .delete()
    .eq("slug", slug)
    .select("slug");
  if (error) return { error: dbErrorMessage(error) };
  if (!data?.length) return { error: "ลบไม่สำเร็จ ลองอีกครั้ง" };
  await removeUnusedProductImages(
    supabase,
    droppedPaths([row.image_path, ...(rows ?? []).map((r) => r.path)], []),
  );
  revalidateProduct(slug, row.character_type);
  redirect("/admin/products?deleted=1");
}
