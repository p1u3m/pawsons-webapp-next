"use client";

import { useState } from "react";
import Image from "next/image";
import { PlusIcon, TrashIcon } from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import { supabaseUrl } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";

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
  shape = "square",
  eager = false,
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
  /** The tile's proportions: square for products, 4:5 portrait for post covers. */
  shape?: "square" | "portrait";
  /** The main picture of an editor: load it at once, it is the largest thing on screen. */
  eager?: boolean;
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
      // The name is new every time, so the file never changes: let caches keep it a year.
      .upload(path, file, { contentType: file.type, upsert: false, cacheControl: "31536000" });
    setBusy(false);
    if (uploadError) return setError("อัปโหลดไม่สำเร็จ ลองอีกครั้ง");
    setValue(store === "url" ? publicUrl(bucket, path) : path);
    onChange?.();
  }

  return (
    <div className="grid content-start gap-1.5">
      <span className="text-xs font-semibold text-foreground">{label}</span>
      {/* The whole tile is the file button: tap it to add or change the picture. */}
      <label
        className={cn(
          "group relative grid w-full cursor-pointer place-items-center overflow-hidden rounded-lg border bg-muted",
          shape === "portrait" ? "aspect-[4/5]" : "aspect-square",
          preview
            ? "border-border"
            : "border-dashed border-input text-muted-foreground hover:border-ring hover:text-foreground",
          "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
          busy && "pointer-events-none",
        )}
      >
        {preview ? (
          <Image
            data-testid={`image-preview-${name}`}
            src={preview}
            alt=""
            fill
            preload={eager}
            sizes="(min-width: 1024px) 160px, 33vw"
            className="object-cover"
          />
        ) : (
          <span className="grid justify-items-center gap-1 text-xs font-semibold">
            <PlusIcon aria-hidden="true" className="size-5" />
            เพิ่มรูป
          </span>
        )}
        {preview && !busy ? (
          <span className="absolute inset-x-1.5 bottom-1.5 rounded-full bg-background/95 py-1 text-center text-xs font-semibold text-foreground opacity-0 shadow-soft group-hover:opacity-100 group-has-focus-visible:opacity-100 max-md:opacity-100">
            เปลี่ยนรูป
          </span>
        ) : null}
        {busy ? (
          <span className="absolute inset-0 grid place-items-center bg-background/80 text-xs font-semibold text-foreground">
            กำลังอัปโหลด…
          </span>
        ) : null}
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
          className="flex min-h-9 w-fit items-center gap-1 rounded-lg text-xs text-muted-foreground hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring"
          onClick={() => {
            setValue("");
            onChange?.();
          }}
        >
          <TrashIcon aria-hidden="true" /> เอาออก
        </button>
      ) : null}
      <input type="hidden" name={name} value={value} />
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** The one note about picture files, shown once above a group of picture tiles. */
export const PICTURE_HINT = "JPG, PNG, WEBP หรือ GIF ไม่เกิน 5MB";
