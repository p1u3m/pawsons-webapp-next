"use client";

import { useState, useTransition } from "react";
import { deletePost, savePost } from "@/app/admin/contents/actions";
import { characters } from "@/lib/data";
import { LANGUAGES, type CategoryRow, type ContentRow } from "@/lib/posts";
import {
  FormNotice,
  Notice,
  SaveBar,
  SavePanel,
  adminButton,
  adminCard,
  adminHint,
  adminInput,
  adminLabel,
  editorGrid,
  editorSection,
  editorSide,
  sectionTitle,
} from "./admin-ui";
import { ImageUpload, PICTURE_HINT } from "./image-upload";
import { useAdminForm } from "./use-admin-form";

/**
 * One post. Wide screens: the words on the left; where it is filed, its cover and Save in a
 * panel on the right. The words follow the category's layout (a situation, or a quote).
 */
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
  const { state, form, pending, markChanged } = useAdminForm(
    savePost.bind(null, post?.id ?? null),
    saved ? { ok: true, message: "บันทึกแล้ว" } : {},
    { guardLeave: true },
  );
  const [category, setCategory] = useState(post?.category ?? categories[0]?.slug ?? "situation");
  const isQuote = categories.find((c) => c.slug === category)?.layout === "quote";
  const buttons = (
    <>
      <button type="submit" disabled={pending} className={adminButton()}>
        {pending ? "กำลังบันทึก…" : "บันทึก"}
      </button>
      {post ? (
        <a href={`/contents/${post.id}`} target="_blank" className={adminButton("secondary")}>
          ดูหน้าโพสต์
        </a>
      ) : null}
    </>
  );

  return (
    <form {...form} className={`${editorGrid} max-lg:pb-24`}>
      <section className={`${editorSection} min-w-0`}>
        <h2 id="post-words" className={sectionTitle}>
          {isQuote ? "คำคม" : "เนื้อเรื่อง"}
        </h2>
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
                rows={3}
                maxLength={500}
                defaultValue={post?.body_1 ?? ""}
                className={adminInput}
              />
            </label>
            <label className={adminLabel}>
              บรรทัดที่ 2
              <textarea
                name="body_2"
                rows={3}
                maxLength={500}
                defaultValue={post?.body_2 ?? ""}
                className={adminInput}
              />
            </label>
          </>
        )}
      </section>

      <aside className={editorSide}>
        <SavePanel notice={<FormNotice state={state} />}>{buttons}</SavePanel>

        <section className={editorSection}>
          <h2 id="post-filing" className={sectionTitle}>
            จัดหมวด
          </h2>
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
          <div className="grid grid-cols-2 gap-3">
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
            {isQuote ? null : (
              <label className={adminLabel}>
                เลขสถานการณ์
                <input
                  name="situation_no"
                  type="number"
                  min={1}
                  max={999}
                  defaultValue={post?.situation_no ?? ""}
                  className={`${adminInput} tabular-nums`}
                />
              </label>
            )}
          </div>
          {isQuote ? null : <span className={adminHint}>เรื่องเดียวกันใช้เลขเดียวกัน</span>}
        </section>

        <section className={editorSection}>
          <div className="grid gap-0.5">
            <h2 id="post-cover" className={sectionTitle}>
              รูปปก
            </h2>
            <span className={adminHint}>สัดส่วน 4:5 · {PICTURE_HINT}</span>
          </div>
          <div className="w-40 max-lg:w-36">
            <ImageUpload
              bucket="content-images"
              name="cover_image_url"
              label="รูปปก"
              store="url"
              folder="posts"
              shape="portrait"
              defaultValue={post?.cover_image_url ?? null}
              onChange={markChanged}
            />
          </div>
        </section>

        {post ? <DeletePost id={post.id} /> : null}
      </aside>

      <SaveBar notice={<FormNotice state={state} />}>{buttons}</SaveBar>
    </form>
  );
}

function DeletePost({ id }: { id: number }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <section className={`${adminCard} grid justify-items-start gap-3`} aria-label="ลบโพสต์">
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
