"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon, TrashIcon, UploadSimpleIcon } from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import { supabaseUrl } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";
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
  onChange,
}: {
  bucket: Bucket;
  name: string;
  label: string;
  defaultValue: string | null;
  /** The folder in the bucket, or read it from another field of the form when uploading. */
  folder?: string;
  folderField?: string;
  store?: "path" | "url";
  /** Told when the picture changes (the hidden input fires no event of its own). */
  onChange?: () => void;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const preview = value ? (store === "url" ? value : publicUrl(bucket, value)) : null;

  async function upload(file: File, form: HTMLFormElement | null) {
    setError("");
    const ext = TYPES[file.type];
    if (!ext) return setError("ใช้ได้เฉพาะไฟล์ JPG, PNG, WEBP หรือ GIF");
    if (file.size > MAX_BYTES) return setError("ไฟล์ใหญ่เกิน 5MB");
    const fromField = folderField
      ? (form?.elements.namedItem(folderField) as HTMLInputElement | null)?.value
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
    onChange?.();
  }

  return (
    <div className="grid content-start gap-2">
      <span className={adminLabel}>{label}</span>
      <div className="flex items-center gap-3">
        {preview ? (
          <Image
            data-testid={`image-preview-${name}`}
            src={preview}
            alt=""
            width={80}
            height={80}
            className="size-20 shrink-0 rounded-tile border border-line bg-paper-soft object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-20 shrink-0 place-items-center rounded-tile border border-dashed border-line-strong bg-paper-soft text-ink-faint"
          >
            <ImageIcon className="size-6" />
          </span>
        )}
        <div className="grid justify-items-start gap-1">
          <label
            className={cn(
              adminButton("secondary"),
              "cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
              busy && "pointer-events-none opacity-60",
            )}
          >
            <UploadSimpleIcon aria-hidden="true" className="size-4" />
            {busy ? "กำลังอัปโหลด…" : preview ? "เปลี่ยนรูป" : "เลือกรูป"}
            <input
              type="file"
              aria-label={label}
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={busy}
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void upload(file, event.target.form);
                event.target.value = "";
              }}
            />
          </label>
          {preview && !busy ? (
            <button
              type="button"
              className="flex min-h-9 items-center gap-1 rounded-tile px-1 text-caption text-ink-muted underline hover:text-danger-ink"
              onClick={() => {
                setValue("");
                onChange?.();
              }}
            >
              <TrashIcon aria-hidden="true" /> เอารูปออก
            </button>
          ) : (
            <span className={adminHint}>JPG, PNG, WEBP, GIF ไม่เกิน 5MB</span>
          )}
        </div>
      </div>
      <input type="hidden" name={name} value={value} />
      {error ? (
        <p role="alert" className="text-caption text-danger-ink">
          {error}
        </p>
      ) : null}
    </div>
  );
}
