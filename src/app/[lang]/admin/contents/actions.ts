"use server";

import { revalidatePage } from "@/lib/i18n/revalidate";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin/auth";
import { removeUnusedCover } from "@/lib/admin/images";
import { NO_ACCESS, dbErrorMessage, type FormState } from "@/lib/admin/form";
import { parsePostInput } from "@/lib/admin/post-input";

function revalidatePost(id: number, characterTypes: (string | null | undefined)[]) {
  revalidatePage("/admin");
  revalidatePage("/admin/contents");
  revalidatePage(`/admin/contents/${id}`);
  revalidatePage("/contents");
  revalidatePage(`/contents/${id}`);
  for (const type of new Set(characterTypes)) {
    if (type) revalidatePage(`/characters/${type.toLowerCase()}`);
  }
}

/** Creates a post (id null) or saves an existing one. */
export async function savePost(
  id: number | null,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: NO_ACCESS };
  const parsed = parsePostInput(form);
  if (!parsed.ok) return { error: parsed.error };
  const { supabase } = admin;

  if (id === null) {
    const { data, error } = await supabase
      .from("contents")
      .insert(parsed.value)
      .select("id")
      .single();
    if (error || !data) return { error: dbErrorMessage(error) };
    revalidatePost(data.id, [parsed.value.character_type]);
    redirect(`/admin/contents/${data.id}?saved=1`);
  }

  const { data: before } = await supabase
    .from("contents")
    .select("character_type,cover_image_url")
    .eq("id", id)
    .maybeSingle();
  if (!before) return { error: "ไม่พบโพสต์นี้" };
  const { error } = await supabase.from("contents").update(parsed.value).eq("id", id);
  if (error) return { error: dbErrorMessage(error) };
  revalidatePost(id, [before.character_type, parsed.value.character_type]);
  if (before.cover_image_url !== parsed.value.cover_image_url) {
    await removeUnusedCover(supabase, before.cover_image_url);
  }
  return { ok: true, message: "บันทึกแล้ว" };
}

export async function deletePost(id: number): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: NO_ACCESS };
  const { data, error } = await admin.supabase
    .from("contents")
    .delete()
    .eq("id", id)
    .select("character_type,cover_image_url");
  if (error) return { error: dbErrorMessage(error) };
  if (!data?.length) return { error: "ไม่พบโพสต์นี้" };
  revalidatePost(id, [data[0].character_type]);
  await removeUnusedCover(admin.supabase, data[0].cover_image_url);
  redirect("/admin/contents?deleted=1");
}
