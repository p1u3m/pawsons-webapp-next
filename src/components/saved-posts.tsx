"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PostRows } from "@/components/contents-feed";
import { kitButton } from "@/components/kit/kit";
import { Page, PageHeader } from "@/components/layout/page-layout";
import { BackButton } from "@/components/paper-ui";
import { useAuth } from "@/lib/auth/use-auth";
import { useT } from "@/lib/i18n/client";
import type { CategoryRow, ContentRow } from "@/lib/posts";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

/** The posts this member bookmarked, newest saved first. Row security shows only their own. */
function SavedList({ userId }: { userId: string }) {
  const supabase = useMemo(() => createClient(), []);
  const [posts, setPosts] = useState<ContentRow[] | null>(null);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const { tr } = useT();

  useEffect(() => {
    if (!supabase) return;
    let live = true;
    Promise.all([
      supabase
        .from("content_bookmarks")
        .select("created_at, contents(*)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase.from("content_categories").select("*"),
    ]).then(([saved, cats]) => {
      if (!live) return;
      setPosts((saved.data ?? []).flatMap((row) => (row.contents ? [row.contents] : [])));
      setCategories(cats.data ?? []);
    });
    return () => {
      live = false;
    };
  }, [supabase, userId]);

  if (posts === null) {
    return (
      <div aria-busy="true" className="h-40 animate-pulse rounded-(--finch-r-card) bg-white/60" />
    );
  }
  if (posts.length === 0) {
    return (
      <div className="grid justify-items-center gap-4 rounded-(--finch-r-card) bg-white px-6 py-10 text-center">
        <p className="text-body text-ink-muted">
          {tr(
            "ยังไม่มีเรื่องที่บันทึกไว้ กด “บันทึก” ที่หน้าเรื่องไหนก็ได้ แล้วจะมาอยู่ตรงนี้",
            "No saved stories yet. Tap “Save” on any story and it will show up here.",
          )}
        </p>
        <Link href="/contents" className={kitButton({ size: "sm" })}>
          {tr("ไปอ่านเรื่องเล่า", "Read stories")}
        </Link>
      </div>
    );
  }
  return (
    <>
      <p role="status" className="sr-only">
        {tr(
          `${posts.length} เรื่อง`,
          `${posts.length} ${posts.length === 1 ? "story" : "stories"}`,
        )}
      </p>
      <PostRows posts={posts} categories={categories} />
    </>
  );
}

/** /account/saved: every saved story as one long list. Signed out: a way to sign in first. */
export function SavedPostsPage() {
  const { user, loading } = useAuth();
  const { tr } = useT();
  return (
    <Page width="narrow" className="gap-5 md:gap-6">
      <BackButton href="/account" label={tr("กลับไปหน้าบัญชี", "Back to account")} />
      <PageHeader
        title={tr("เรื่องที่บันทึกไว้", "Saved stories")}
        lead={tr("แตะเรื่องที่อยากอ่านต่อได้เลย", "Tap a story to keep reading.")}
      />
      {loading ? (
        <div aria-busy="true" className="h-40 animate-pulse rounded-(--finch-r-card) bg-white/60" />
      ) : user ? (
        <SavedList userId={user.id} />
      ) : (
        <div className="grid justify-items-center gap-4 rounded-(--finch-r-card) bg-white px-6 py-10 text-center">
          <p className="text-body text-ink-muted">
            {tr("เข้าสู่ระบบเพื่อดูเรื่องที่คุณบันทึกไว้", "Sign in to see the stories you saved.")}
          </p>
          <a
            href={`/auth/google?next=${encodeURIComponent("/account/saved")}`}
            className={cn(kitButton(), "w-full max-w-xs")}
          >
            {tr("เข้าสู่ระบบด้วย Google", "Sign in with Google")}
          </a>
        </div>
      )}
    </Page>
  );
}
