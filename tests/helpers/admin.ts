import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { loadSupabaseEnv } from "./env";

/** A service-role client for setting up and cleaning test data. Null without the key in .env.local. */
export function adminClient(): SupabaseClient | null {
  const { url } = loadSupabaseEnv();
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !service) return null;
  return createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
}
