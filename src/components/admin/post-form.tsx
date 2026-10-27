"use client";

import { useState, useTransition } from "react";
import { deletePost, savePost } from "@/app/admin/contents/actions";
import { characters } from "@/lib/data";
import { LANGUAGES, type CategoryRow, type ContentRow } from "@/lib/posts";
import { Notice, adminButton, adminCard, adminHint, adminInput, adminLabel } from "./admin-ui";
import { ImageUpload } from "./image-upload";
import { useAdminForm } from "./use-admin-form";

export function PostForm({
  post,
  categories,
  saved = false,
}: {
  /** Null for a new post. */
  post: ContentRow | null;
  categories: CategoryRow[];
  saved?: boolean;
}) {
  const { state, onSubmit, pending } = useAdminForm(
    savePost.bind(null, post?.id ?? null),
    saved ? { ok: true, message: "บันทึกแล้ว" } : {},
  );
  const [category, setCategory] = useState(post?.category ?? categories[0]?.slug ?? "situation");
  const isQuote = categories.find((c) => c.slug === category)?.layout === "quote";
  const section = `${adminCard} grid gap-4`;

  return (
    <div className="grid gap-4">
      <form onSubmit={onSubmit} className="grid gap-4">
        <section className={section}>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className={adminLabel}>
              หมวด
              <select
                name="category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className={adminInput}
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label className={adminLabel}>
              ตัวละคร
              <select
                name="character_type"
                required
                defaultValue={post?.character_type ?? ""}
                className={adminInput}
              >
                <option value="" disabled>
                  เลือกตัวละคร
                </option>
                {characters.map((c) => (
                  <option key={c.type} value={c.type}>
                    {c.type} · {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={adminLabel}>
              ภาษา
              <select name="language" defaultValue={post?.language ?? "th"} className={adminInput}>
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className={adminLabel}>
            {isQuote ? "หัวเรื่อง (คำคม)" : "หัวเรื่อง"}
            <textarea
              name="title"
              required
              rows={2}
              maxLength={300}
              defaultValue={post?.title}
              className={adminInput}
            />
          </label>
          {isQuote ? (
            <label className={adminLabel}>
              ผู้กล่าว
              <input
                name="quote_author"
                maxLength={80}
                defaultValue={post?.quote_author ?? ""}
                className={adminInput}
              />
            </label>
          ) : (
            <>
              <label className={adminLabel}>
                บรรทัดที่ 1
                <textarea
                  name="body_1"
                  rows={2}
                  maxLength={500}
                  defaultValue={post?.body_1 ?? ""}
                  className={adminInput}
                />
              </label>
              <label className={adminLabel}>
                บรรทัดที่ 2
                <textarea
                  name="body_2"
                  rows={2}
                  maxLength={500}
                  defaultValue={post?.body_2 ?? ""}
                  className={adminInput}
                />
              </label>
              <label className={`${adminLabel} max-w-[200px]`}>
                เลขสถานการณ์
                <input
                  name="situation_no"
                  type="number"
                  min={1}
                  max={999}
                  defaultValue={post?.situation_no ?? ""}
                  className={adminInput}
                />
                <span className={adminHint}>เรื่องเดียวกันใช้เลขเดียวกัน</span>
              </label>
            </>
          )}
        </section>

        <section className={section}>
          <ImageUpload
            bucket="content-images"
            name="cover_image_url"
            label="รูปปก"
            store="url"
            folder="posts"
            defaultValue={post?.cover_image_url ?? null}
          />
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pending} className={adminButton()}>
            {pending ? "กำลังบันทึก…" : "บันทึก"}
          </button>
          {post ? (
            <a href={`/contents/${post.id}`} target="_blank" className={adminButton("secondary")}>
              ดูหน้าโพสต์
            </a>
          ) : null}
        </div>
        {state.error ? <Notice tone="error">{state.error}</Notice> : null}
        {state.ok ? <Notice tone="ok">{state.message}</Notice> : null}
      </form>

      {post ? <DeletePost id={post.id} /> : null}
    </div>
  );
}

function DeletePost({ id }: { id: number }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <section className={`${adminCard} grid justify-items-start gap-3`}>
      {confirming ? (
        <>
          <p className="text-body-sm text-ink-soft">
            ลบแล้วกู้คืนไม่ได้ ลิงก์ของโพสต์นี้จะใช้ไม่ได้อีก
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={pending}
              className={adminButton("danger")}
              onClick={() =>
                start(async () => {
                  const result = await deletePost(id);
                  if (result?.error) setError(result.error);
                })
              }
            >
              {pending ? "กำลังลบ…" : "ยืนยันลบ"}
            </button>
            <button
              type="button"
              className={adminButton("secondary")}
              onClick={() => setConfirming(false)}
            >
              ไม่ลบ
            </button>
          </div>
        </>
      ) : (
        <button type="button" className={adminButton("danger")} onClick={() => setConfirming(true)}>
          ลบโพสต์
        </button>
      )}
      {error ? <Notice tone="error">{error}</Notice> : null}
    </section>
  );
}
