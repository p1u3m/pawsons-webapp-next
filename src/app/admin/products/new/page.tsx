import { AdminHeader } from "@/components/admin/admin-ui";
import { BackLink } from "@/components/admin/back-link";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "เพิ่มสินค้า" };

export default async function NewProduct() {
  await requireAdmin();
  return (
    <>
      <BackLink href="/admin/products">สินค้าทั้งหมด</BackLink>
      <AdminHeader title="เพิ่มสินค้า" />
      <ProductForm product={null} />
    </>
  );
}
