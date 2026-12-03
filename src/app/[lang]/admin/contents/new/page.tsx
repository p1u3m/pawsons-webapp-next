import { AdminHeader } from "@/components/admin/admin-ui";
import { PostForm } from "@/components/admin/post-form";
import { requireAdmin } from "@/lib/admin/auth";
import { getSituationOptions } from "@/lib/admin/situations";

export const metadata = { title: "เขียนโพสต์" };

export default async function NewPost() {
  const { supabase } = await requireAdmin();
  const [{ data: categories }, situations] = await Promise.all([
    supabase.from("content_categories").select("*").order("sort_order"),
    getSituationOptions(supabase),
  ]);
  return (
    <>
      <AdminHeader title="เขียนโพสต์" back={{ href: "/admin/contents", label: "โพสต์ทั้งหมด" }} />
      <PostForm post={null} categories={categories ?? []} situations={situations} />
    </>
  );
}
