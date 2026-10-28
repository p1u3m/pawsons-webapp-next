import { AdminHeader, EmptyRows } from "@/components/admin/admin-ui";
import { BackLink } from "@/components/admin/back-link";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { deleteProduct } from "../actions";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "แก้สินค้า" };

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditProduct({ params, searchParams }: Props) {
  const { supabase } = await requireAdmin();
  const { slug } = await params;
  const saved = (await searchParams).saved === "1";
  const [{ data: product }, { data: images }] = await Promise.all([
    supabase.from("shop_products").select("*").eq("slug", slug).maybeSingle(),
    supabase
      .from("shop_product_images")
      .select("path")
      .eq("product_slug", slug)
      .order("sort_order"),
  ]);

  return (
    <>
      {product ? (
        <>
          <AdminHeader
            title={product.title}
            description={`/shop/${product.slug}`}
            back={{ href: "/admin/products", label: "สินค้าทั้งหมด" }}
            action={
              <ConfirmDeleteButton
                label="ลบสินค้า"
                question="ยืนยันการลบสินค้า"
                warning="ลบแล้วกู้คืนไม่ได้ ออเดอร์เก่ายังเห็นชื่อและราคาเดิม ถ้าแค่อยากเลิกขายชั่วคราว ใช้ปิดการขายแทน"
                action={deleteProduct.bind(null, product.slug)}
              />
            }
          />
          <ProductForm
            saved={saved}
            product={{ ...product, extra: (images ?? []).map((image) => image.path) }}
          />
        </>
      ) : (
        <>
          <BackLink href="/admin/products">สินค้าทั้งหมด</BackLink>
          <EmptyRows>ไม่พบสินค้านี้</EmptyRows>
        </>
      )}
    </>
  );
}
