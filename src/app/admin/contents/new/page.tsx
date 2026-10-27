import { AdminHeader } from "@/components/admin/admin-ui";
import { BackLink } from "@/components/admin/back-link";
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
      <BackLink href="/admin/contents">โพสต์ทั้งหมด</BackLink>
      <AdminHeader title="เขียนโพสต์" />
      <PostForm post={null} categories={categories ?? []} />
    </>
  );
}
