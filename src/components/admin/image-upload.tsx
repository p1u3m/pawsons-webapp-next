"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImageIcon, TrashIcon } from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import { supabaseUrl } from "@/lib/supabase/env";
import { adminButton, adminHint, adminLabel } from "./admin-ui";

type Bucket = "content-images" | "shop-product-images";

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const MAX_BYTES = 5 * 1024 * 1024;

function publicUrl(bucket: Bucket, path: string) {
  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

/**
 * Uploads a picture straight from the browser to a public bucket (the admin storage policy
 * allows it), then keeps its path, or its public address with `store="url"`, in a hidden
 * input for the form action. Server Actions are not used for the file: they cap bodies at 1MB.
 */
export function ImageUpload({
  bucket,
  name,
  label,
  defaultValue,
  folder,
  folderField,
  store = "path",
}: {
  bucket: Bucket;
  name: string;
  label: string;
  defaultValue: string | null;
  /** The folder in the bucket, or read it from another field of the form when uploading. */
  folder?: string;
  folderField?: string;
  store?: "path" | "url";
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const preview = value ? (store === "url" ? value : publicUrl(bucket, value)) : null;

  async function upload(file: File) {
    setError("");
    const ext = TYPES[file.type];
    if (!ext) return setError("ใช้ได้เฉพาะไฟล์ JPG, PNG, WEBP หรือ GIF");
    if (file.size > MAX_BYTES) return setError("ไฟล์ใหญ่เกิน 5MB");
    const fromField = folderField
      ? (input.current?.form?.elements.namedItem(folderField) as HTMLInputElement | null)?.value
      : undefined;
    const dir = (fromField || folder || "uploads").trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]{0,59}$/.test(dir)) return setError("ใส่ชื่อในลิงก์ก่อนอัปโหลดรูป");
    const supabase = createClient();
    if (!supabase) return setError("ยังไม่ได้ตั้งค่า Supabase");
    setBusy(true);
    const path = `${dir}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(path, file, { contentType: file.type, upsert: false });
    setBusy(false);
    if (uploadError) return setError("อัปโหลดไม่สำเร็จ ลองอีกครั้ง");
    setValue(store === "url" ? publicUrl(bucket, path) : path);
  }

  return (
    <div className="grid content-start gap-2">
      <label className={adminLabel}>
        {label}
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          disabled={busy}
          className="text-body-sm font-normal file:mr-3 file:min-h-11 file:rounded-full file:border file:border-line-strong file:bg-cream file:px-4 file:text-body-sm file:font-semibold"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
            event.target.value = "";
          }}
        />
        <span className={adminHint}>JPG, PNG, WEBP หรือ GIF ไม่เกิน 5MB</span>
      </label>
      <input type="hidden" name={name} value={value} />
      {busy ? <p className="text-caption text-ink-muted">กำลังอัปโหลด…</p> : null}
      {error ? (
        <p role="alert" className="text-caption text-danger-ink">
          {error}
        </p>
      ) : null}
      {preview ? (
        <div className="flex items-center gap-3">
          <Image
            data-testid={`image-preview-${name}`}
            src={preview}
            alt=""
            width={72}
            height={72}
            className="size-18 rounded-tile border border-line object-cover"
          />
          <button type="button" className={adminButton("secondary")} onClick={() => setValue("")}>
            <TrashIcon aria-hidden="true" /> เอารูปออก
          </button>
        </div>
      ) : (
        <div className="grid size-18 place-items-center rounded-tile border border-dashed border-line-strong text-ink-faint">
          <ImageIcon aria-hidden="true" className="size-6" />
        </div>
      )}
    </div>
  );
}
