import { AdminHeader, NotFoundPanel } from "@/components/admin/admin-ui";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { deletePost } from "../actions";
import { PostForm } from "@/components/admin/post-form";
import { requireAdmin } from "@/lib/admin/auth";
import { parseContentId } from "@/lib/posts";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const id = parseContentId((await params).id);
  return { title: id ? `โพสต์ #${id}` : "โพสต์" };
}

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditPost({ params, searchParams }: Props) {
  const { supabase } = await requireAdmin();
  const id = parseContentId((await params).id);
  const saved = (await searchParams).saved === "1";
  const [{ data: post }, { data: categories }] = await Promise.all([
    id === null
      ? Promise.resolve({ data: null })
      : supabase.from("contents").select("*").eq("id", id).maybeSingle(),
    supabase.from("content_categories").select("*").order("sort_order"),
  ]);

  return (
    <>
      {post ? (
        <>
          <AdminHeader
            title={`โพสต์ #${post.id}`}
            description={`/contents/${post.id}`}
            back={{ href: "/admin/contents", label: "โพสต์ทั้งหมด" }}
            action={
              <ConfirmDeleteButton
                label="ลบโพสต์"
                question="ยืนยันการลบโพสต์"
                warning="ลบแล้วกู้คืนไม่ได้ ลิงก์ของโพสต์นี้จะใช้ไม่ได้อีก"
                action={deletePost.bind(null, post.id)}
              />
            }
          />
          <PostForm post={post} categories={categories ?? []} saved={saved} />
        </>
      ) : (
        <NotFoundPanel
          title="ไม่พบโพสต์นี้"
          back={{ href: "/admin/contents", label: "โพสต์ทั้งหมด" }}
        />
      )}
    </>
  );
}
