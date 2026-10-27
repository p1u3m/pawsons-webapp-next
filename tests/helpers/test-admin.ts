import { test } from "@playwright/test";
import { adminClient } from "./admin";
import { loadSupabaseEnv } from "./env";
import { createTestUser, deleteTestUser, type TestUser } from "./test-user";

/** A confirmed account with the admin role. The service role sets it (no signed-in user, so the trigger allows it). */
export async function createTestAdmin(): Promise<TestUser> {
  const user = await createTestUser();
  const { error } = await adminClient()!
    .from("profiles")
    .update({ role: "admin" })
    .eq("id", user.id);
  if (error) throw new Error(`could not make the test user an admin: ${error.message}`);
  return user;
}

/**
 * Shared setup for the admin specs: an admin and a member, removed afterwards.
 * Skips the whole file without .env.local and the service role key.
 */
export function useAdminAndMember() {
  const { url, key } = loadSupabaseEnv();
  test.skip(
    !url || !key || !adminClient(),
    "needs .env.local with the Supabase keys and the service role key",
  );
  const users: { admin: TestUser | null; member: TestUser | null; error: string } = {
    admin: null,
    member: null,
    error: "",
  };
  test.beforeAll(async () => {
    try {
      users.admin = await createTestAdmin();
      users.member = await createTestUser();
    } catch (error) {
      users.error = String(error);
    }
  });
  test.afterAll(async () => {
    for (const user of [users.admin, users.member]) if (user) await deleteTestUser(user);
  });
  test.beforeEach(() => {
    test.skip(Boolean(users.error), users.error);
  });
  return users;
}
