import { AdminHeader, NotFoundPanel } from "@/components/admin/admin-ui";
import { ConfirmAction } from "@/components/admin/confirm-action";
import { deleteProduct } from "../actions";
import { ProductForm } from "@/components/admin/product-form";
import { getAdmin, requireAdmin } from "@/lib/admin/auth";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const admin = await getAdmin();
  const { data } = admin
    ? await admin.supabase
        .from("shop_products")
        .select("title")
        .eq("slug", (await params).slug)
        .maybeSingle()
    : { data: null };
  return { title: data?.title ?? "สินค้า" };
}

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
              <ConfirmAction
                label="ลบสินค้า"
                icon="trash"
                confirmLabel="ยืนยันลบ"
                pendingLabel="กำลังลบ…"
                cancelLabel="ไม่ลบ"
                question="ยืนยันการลบสินค้า"
                onConfirm={deleteProduct.bind(null, product.slug)}
              >
                <p>
                  ลบแล้วกู้คืนไม่ได้ ออเดอร์เก่ายังเห็นชื่อและราคาเดิม ถ้าแค่อยากเลิกขายชั่วคราว
                  ใช้ปิดการขายแทน
                </p>
              </ConfirmAction>
            }
          />
          <ProductForm
            saved={saved}
            product={{ ...product, extra: (images ?? []).map((image) => image.path) }}
          />
        </>
      ) : (
        <NotFoundPanel
          title="ไม่พบสินค้านี้"
          back={{ href: "/admin/products", label: "สินค้าทั้งหมด" }}
        />
      )}
    </>
  );
}
