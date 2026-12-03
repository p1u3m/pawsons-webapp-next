"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { BookmarkSimpleIcon, HeartIcon, ShareNetworkIcon } from "@phosphor-icons/react";
import { setBookmark, setLike } from "@/app/[lang]/contents/actions";
import { useAuth } from "@/lib/auth/use-auth";
import { useT } from "@/lib/i18n/client";
import { LOCALE } from "@/lib/i18n/lang";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const button =
  "inline-flex min-h-11 items-center gap-2 rounded-full bg-cream px-4 text-body-sm font-bold text-ink press-card [--depth:3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-60";

/**
 * Like (a heart with the number everyone sees), bookmark and share for one post. The page is
 * static: the fresh count and this member's own choices are read here, in the browser.
 * A visitor who is not signed in is sent to sign in, then back to this post.
 */
export function PostActions({
  contentId,
  title,
  initialLikes,
}: {
  contentId: number;
  title: string;
  initialLikes: number;
}) {
  const supabase = useMemo(() => createClient(), []);
  const { user, loading } = useAuth();
  const { lang, tr } = useT();
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [note, setNote] = useState("");
  const [pending, startTransition] = useTransition();
  // A tap wins over the first read of this member's choices, if that read comes back later.
  const touched = useRef({ like: false, save: false });

  // The number may have moved since the page was built.
  useEffect(() => {
    if (!supabase) return;
    let live = true;
    supabase
      .from("contents")
      .select("like_count")
      .eq("id", contentId)
      .maybeSingle()
      .then(({ data }) => {
        if (live && data) setLikes(data.like_count);
      });
    return () => {
      live = false;
    };
  }, [supabase, contentId]);

  // This member's own like and bookmark (row security shows each member only their own).
  const userId = user?.id;
  useEffect(() => {
    if (!supabase || !userId) {
      setLiked(false);
      setSaved(false);
      return;
    }
    let live = true;
    touched.current = { like: false, save: false };
    Promise.all([
      supabase.from("content_likes").select("content_id").eq("content_id", contentId).maybeSingle(),
      supabase
        .from("content_bookmarks")
        .select("content_id")
        .eq("content_id", contentId)
        .maybeSingle(),
    ]).then(([like, bookmark]) => {
      if (!live) return;
      if (!touched.current.like) setLiked(Boolean(like.data));
      if (!touched.current.save) setSaved(Boolean(bookmark.data));
    });
    return () => {
      live = false;
    };
  }, [supabase, userId, contentId]);

  function signIn() {
    window.location.assign(`/auth/google?next=${encodeURIComponent(`/contents/${contentId}`)}`);
  }

  function toggleLike() {
    if (!user) return signIn();
    touched.current.like = true;
    const on = !liked;
    // Show it at once; the answer brings the real number, or puts it back.
    setLiked(on);
    setLikes((n) => Math.max(0, n + (on ? 1 : -1)));
    startTransition(async () => {
      const result = await setLike(contentId, on);
      if (result.ok) {
        setLikes(result.likeCount);
        return;
      }
      setLiked(!on);
      setLikes((n) => Math.max(0, n + (on ? -1 : 1)));
      if (result.reason === "not_signed_in") signIn();
      else
        setNote(
          tr("ยังกดถูกใจไม่ได้ ลองใหม่อีกครั้งนะ", "Could not like this yet. Please try again."),
        );
    });
  }

  function toggleSave() {
    if (!user) return signIn();
    touched.current.save = true;
    const on = !saved;
    setSaved(on);
    startTransition(async () => {
      const result = await setBookmark(contentId, on);
      if (result.ok) {
        setNote(
          on
            ? tr(
                "บันทึกไว้แล้ว ดูได้ที่ บัญชี > เรื่องที่บันทึกไว้",
                "Saved. Find it in Account > Saved stories.",
              )
            : tr("เอาออกจากที่บันทึกไว้แล้ว", "Removed from your saved stories."),
        );
        return;
      }
      setSaved(!on);
      if (result.reason === "not_signed_in") signIn();
      else
        setNote(
          tr("ยังบันทึกไม่ได้ ลองใหม่อีกครั้งนะ", "Could not save this yet. Please try again."),
        );
    });
  }

  async function share() {
    const url = `${window.location.origin}/contents/${contentId}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // Closed without sharing: nothing to say.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setNote(tr("คัดลอกลิงก์แล้ว ส่งต่อให้เพื่อนได้เลย", "Link copied. Send it to a friend."));
    } catch {
      setNote(url);
    }
  }

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={toggleLike}
          disabled={loading}
          aria-pressed={liked}
          aria-label={tr(`ถูกใจ ${likes} คน`, `${likes} ${likes === 1 ? "like" : "likes"}`)}
          className={cn(button, liked && "text-[#e0245e]")}
        >
          <HeartIcon size={20} weight={liked ? "fill" : "bold"} aria-hidden />
          <span aria-hidden>{likes.toLocaleString(LOCALE[lang])}</span>
        </button>
        <button
          type="button"
          onClick={toggleSave}
          disabled={loading || pending}
          aria-pressed={saved}
          className={button}
        >
          <BookmarkSimpleIcon size={20} weight={saved ? "fill" : "bold"} aria-hidden />
          {saved ? tr("บันทึกแล้ว", "Saved") : tr("บันทึก", "Save")}
        </button>
        <button type="button" onClick={share} className={button}>
          <ShareNetworkIcon size={20} weight="bold" aria-hidden />
          {tr("แชร์", "Share")}
        </button>
      </div>
      <p role="status" className="min-h-[1lh] text-caption text-ink-muted">
        {note}
      </p>
    </div>
  );
}
