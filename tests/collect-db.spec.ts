import { test, expect } from "@playwright/test";
import { loadSupabaseEnv } from "./helpers/env";
import { adminClient } from "./helpers/admin";
import { createTestUser, deleteTestUser, signedInClient } from "./helpers/test-user";

const { url, key } = loadSupabaseEnv();
test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

test("anonymous visitors cannot call collect_sync", async ({ request }) => {
  const res = await request.post(`${url}/rest/v1/rpc/collect_sync`, {
    headers: { apikey: key!, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    data: {},
  });
  expect([401, 403]).toContain(res.status());
});

test("a member syncs 192 rows, gets the signup gifts and earns a quiz result", async () => {
  test.skip(!adminClient(), "needs SUPABASE_SERVICE_ROLE_KEY to make a test user");
  const user = await createTestUser();
  try {
    const { client } = await signedInClient(user);
    const rec = await client.rpc("collect_record", { kind: "quiz_result", character_type: "ISTP" });
    expect(rec.error).toBeNull();
    expect(rec.data).toHaveLength(1);
    expect(rec.data?.[0]).toMatchObject({ id: "istp-01" });

    const sync = await client.rpc("collect_sync");
    expect(sync.error).toBeNull();
    expect(sync.data).toHaveLength(192);
    const gifts = (sync.data ?? []).filter(
      (row: { collectible_id: string; earned_at: string | null }) =>
        row.collectible_id.endsWith("-09") && row.earned_at,
    );
    expect(gifts).toHaveLength(16);
  } finally {
    await deleteTestUser(user);
  }
});
