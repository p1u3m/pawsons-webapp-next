import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { BrowserContext } from "@playwright/test";
import { adminClient } from "./admin";
import { loadSupabaseEnv } from "./env";

export type TestUser = { id: string; email: string; password: string };

/** Makes a confirmed account for a test. Needs the service role key and email sign-in enabled. */
export async function createTestUser(): Promise<TestUser> {
  const admin = adminClient();
  if (!admin) throw new Error("needs SUPABASE_SERVICE_ROLE_KEY in .env.local");
  const email = `e2e-${randomUUID().slice(0, 8)}@example.test`;
  const password = `Pw-${randomUUID()}`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: "E2E Shopper" },
  });
  if (error || !data.user) throw new Error(`could not create a test user: ${error?.message}`);
  return { id: data.user.id, email, password };
}

/** A client signed in as the user, for calling the same functions the site calls. */
export async function signedInClient(user: TestUser) {
  const { url, key } = loadSupabaseEnv();
  const client = createClient(url!, key!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.signInWithPassword({
    email: user.email,
    password: user.password,
  });
  if (error || !data.session) {
    throw new Error(`could not sign the test user in (is email sign-in on?): ${error?.message}`);
  }
  return { client, session: data.session };
}

/** Puts the user's real session in the browser as @supabase/ssr cookies, chunked like the library does. */
export async function signInBrowser(
  context: BrowserContext,
  user: TestUser,
  baseURL = "http://localhost:3100",
) {
  const { session } = await signedInClient(user);
  const { url } = loadSupabaseEnv();
  const name = `sb-${new URL(url!).hostname.split(".")[0]}-auth-token`;
  const value = `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`;
  const SIZE = 3000;
  const parts =
    value.length <= SIZE
      ? [{ name, value }]
      : Array.from({ length: Math.ceil(value.length / SIZE) }, (_, i) => ({
          name: `${name}.${i}`,
          value: value.slice(i * SIZE, (i + 1) * SIZE),
        }));
  await context.addCookies(parts.map((part) => ({ ...part, url: baseURL })));
}

/** Removes the user and what they ordered. Pending orders are cancelled first so stock comes back. */
export async function deleteTestUser(user: TestUser) {
  const admin = adminClient();
  if (!admin) return;
  try {
    const { client } = await signedInClient(user);
    const { data: pending } = await admin
      .from("shop_orders")
      .select("id")
      .eq("user_id", user.id)
      .eq("status", "pending");
    for (const order of pending ?? []) {
      await client.rpc("shop_cancel_my_order", { p_order_id: order.id });
    }
  } catch {
    // Sign-in may be unavailable; the rows are removed below either way.
  }
  await admin.from("shop_orders").delete().eq("user_id", user.id);
  await admin.auth.admin.deleteUser(user.id);
}
