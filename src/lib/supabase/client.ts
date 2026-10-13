import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { supabaseKey, supabaseUrl } from "./env";

/** The browser client, or null when the project is not configured. */
export function createClient() {
  if (!supabaseUrl || !supabaseKey) return null;
  return createBrowserClient<Database>(supabaseUrl, supabaseKey);
}
