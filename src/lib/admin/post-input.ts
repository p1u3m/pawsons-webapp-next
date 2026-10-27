import { characters } from "@/lib/data";
import { LANGUAGES } from "@/lib/posts";
import { supabaseUrl } from "@/lib/supabase/env";
import { textField } from "./form";
import type { Parsed } from "./product-input";

export type PostInput = {
  category: string;
  character_type: string;
  language: string;
  situation_no: number | null;
  title: string;
  body_1: string | null;
  body_2: string | null;
  quote_author: string | null;
  cover_image_url: string | null;
};

const COVER_PREFIX = `${supabaseUrl}/storage/v1/object/public/content-images/`;

/** The post form, checked against the contents table. */
export function parsePostInput(form: FormData): Parsed<PostInput> {
  const fail = (error: string) => ({ ok: false as const, error });

  const category = textField(form, "category") ?? "";
  if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(category)) return fail("เลือกหมวด");
  const type = textField(form, "character_type")?.toUpperCase() ?? "";
  if (!characters.some((c) => c.type === type)) return fail("เลือกตัวละคร");
  const language = textField(form, "language") ?? "th";
  if (!LANGUAGES.some((l) => l.code === language)) return fail("เลือกภาษา");

  const title = textField(form, "title") ?? "";
  if (!title || title.length > 300) return fail("ใส่หัวเรื่อง (ไม่เกิน 300 ตัวอักษร)");
  const body1 = textField(form, "body_1");
  const body2 = textField(form, "body_2");
  if ((body1?.length ?? 0) > 500 || (body2?.length ?? 0) > 500) {
    return fail("แต่ละบรรทัดยาวไม่เกิน 500 ตัวอักษร");
  }
  const author = textField(form, "quote_author");
  if ((author?.length ?? 0) > 80) return fail("ชื่อผู้กล่าวยาวไม่เกิน 80 ตัวอักษร");

  const noRaw = textField(form, "situation_no");
  if (noRaw && !/^[1-9]\d{0,2}$/.test(noRaw)) return fail("เลขสถานการณ์ต้องเป็น 1 ถึง 999");

  const cover = textField(form, "cover_image_url");
  if (cover && !cover.startsWith(COVER_PREFIX)) return fail("รูปปกไม่ถูกต้อง");

  return {
    ok: true,
    value: {
      category,
      character_type: type,
      language,
      situation_no: noRaw ? Number(noRaw) : null,
      title,
      body_1: body1,
      body_2: body2,
      quote_author: author,
      cover_image_url: cover,
    },
  };
}
