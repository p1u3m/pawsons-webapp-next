import { AdminHeader } from "@/components/admin/admin-ui";
import { PostForm } from "@/components/admin/post-form";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "เขียนโพสต์" };

export default async function NewPost() {
  const { supabase } = await requireAdmin();
  const { data: categories } = await supabase
    .from("content_categories")
    .select("*")
    .order("sort_order");
  return (
    <>
      <AdminHeader title="เขียนโพสต์" back={{ href: "/admin/contents", label: "โพสต์ทั้งหมด" }} />
      <PostForm post={null} categories={categories ?? []} />
    </>
  );
}
