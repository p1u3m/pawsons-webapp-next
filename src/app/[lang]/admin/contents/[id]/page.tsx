import { AdminHeader, NotFoundPanel } from "@/components/admin/admin-ui";
import { ConfirmAction } from "@/components/admin/confirm-action";
import { deletePost } from "../actions";
import { PostForm } from "@/components/admin/post-form";
import { requireAdmin } from "@/lib/admin/auth";
import { getSituationOptions } from "@/lib/admin/situations";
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
  const [{ data: post }, { data: categories }, situations] = await Promise.all([
    id === null
      ? Promise.resolve({ data: null })
      : supabase.from("contents").select("*").eq("id", id).maybeSingle(),
    supabase.from("content_categories").select("*").order("sort_order"),
    getSituationOptions(supabase),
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
              <ConfirmAction
                label="ลบโพสต์"
                icon="trash"
                confirmLabel="ยืนยันลบ"
                pendingLabel="กำลังลบ…"
                cancelLabel="ไม่ลบ"
                question="ยืนยันการลบโพสต์"
                onConfirm={deletePost.bind(null, post.id)}
              >
                <p>ลบแล้วกู้คืนไม่ได้ ลิงก์ของโพสต์นี้จะใช้ไม่ได้อีก</p>
              </ConfirmAction>
            }
          />
          <PostForm
            post={post}
            categories={categories ?? []}
            situations={situations}
            saved={saved}
          />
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
