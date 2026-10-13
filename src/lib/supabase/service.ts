import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { supabaseUrl } from "./env";

/**
 * A client that bypasses RLS. The Stripe webhook is the only caller (it has no signed-in user)
 * and the only functions it may call are shop_mark_paid and shop_expire_order.
 * tests/service-client-use.spec.ts fails if anything else imports this file.
 */
export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !key) return null;
  return createClient<Database>(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
