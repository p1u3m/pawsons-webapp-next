"use client";

import { useState } from "react";
import { savePost } from "@/app/[lang]/admin/contents/actions";
import type { SituationOption } from "@/lib/admin/situations";
import { characters } from "@/lib/data";
import { LANGUAGES, type CategoryRow, type ContentRow } from "@/lib/posts";
import {
  AdminSelect,
  FormNotice,
  SaveBar,
  SavePanel,
  adminButton,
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
  situations,
  saved = false,
}: {
  /** Null for a new post. */
  post: ContentRow | null;
  categories: CategoryRow[];
  /** The situation numbers already in use, to pick from. */
  situations: SituationOption[];
  saved?: boolean;
}) {
  const { state, form, pending, markChanged } = useAdminForm(
    savePost.bind(null, post?.id ?? null),
    saved ? { ok: true, message: "บันทึกแล้ว" } : {},
    { guardLeave: true },
  );
  const [category, setCategory] = useState(post?.category ?? categories[0]?.slug ?? "situation");
  const isQuote = categories.find((c) => c.slug === category)?.layout === "quote";
  const nextNo = Math.max(0, ...situations.map((s) => s.no)) + 1;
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

      <aside className={`${editorSide} max-lg:contents`}>
        <section className={`${editorSection} max-lg:-order-1`}>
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
              eager
              defaultValue={post?.cover_image_url ?? null}
              onChange={markChanged}
            />
          </div>
        </section>

        <SavePanel notice={<FormNotice state={state} />}>{buttons}</SavePanel>

        <section className={editorSection}>
          <h2 id="post-filing" className={sectionTitle}>
            จัดหมวด
          </h2>
          <label className={adminLabel}>
            หมวด
            <AdminSelect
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
            </AdminSelect>
          </label>
          <label className={adminLabel}>
            ตัวละคร
            <AdminSelect name="character_type" required defaultValue={post?.character_type ?? ""}>
              <option value="" disabled>
                เลือกตัวละคร
              </option>
              {characters.map((c) => (
                <option key={c.type} value={c.type}>
                  {c.type} · {c.name}
                </option>
              ))}
            </AdminSelect>
          </label>
          <label className={adminLabel}>
            ภาษา
            <AdminSelect name="language" defaultValue={post?.language ?? "th"}>
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </AdminSelect>
          </label>
          {isQuote ? null : (
            <label className={adminLabel}>
              เรื่อง (เลขสถานการณ์)
              <AdminSelect name="situation_no" defaultValue={String(post?.situation_no ?? "")}>
                <option value="">ไม่ระบุ</option>
                <option value={nextNo}>+ เรื่องใหม่ (เลข {nextNo})</option>
                <optgroup label="เรื่องที่มีอยู่แล้ว">
                  {situations.map((s) => (
                    <option key={s.no} value={s.no}>
                      #{s.no} {s.title} ({s.count})
                    </option>
                  ))}
                </optgroup>
              </AdminSelect>
              <span className={adminHint}>
                ตัวละครอื่นเล่าเรื่องเดียวกัน ให้เลือกเรื่องเดิม
                โพสต์จะขึ้นเป็นเรื่องเดียวกันจากเพื่อนคนอื่น · ตัวเลขในวงเล็บคือจำนวนโพสต์
              </span>
            </label>
          )}
        </section>
      </aside>

      <SaveBar notice={<FormNotice state={state} />}>{buttons}</SaveBar>
    </form>
  );
}
