import "server-only";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** The signed-in admin and a client acting as them, or null for anyone else. */
export async function getAdmin() {
  const supabase = await createClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  return data?.role === "admin" ? { supabase, user } : null;
}

/**
 * For admin pages: anyone who is not an admin gets the not-found page. `src/proxy.ts` already
 * turned them away; this is the second lock. Server Actions use `getAdmin()` and return an error.
 */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) notFound();
  return admin;
}
