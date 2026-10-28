import { AdminHeader } from "@/components/admin/admin-ui";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "เพิ่มสินค้า" };

export default async function NewProduct() {
  await requireAdmin();
  return (
    <>
      <AdminHeader title="เพิ่มสินค้า" back={{ href: "/admin/products", label: "สินค้าทั้งหมด" }} />
      <ProductForm product={null} />
    </>
  );
}
