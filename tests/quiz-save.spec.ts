import { test, expect, type Page } from "@playwright/test";
import { adminClient } from "./helpers/admin";
import { loadSupabaseEnv } from "./helpers/env";
import {
  createTestUser,
  deleteTestUser,
  signedInClient,
  signInBrowser,
  type TestUser,
} from "./helpers/test-user";

const KEY = "pawsons:quiz-result";

async function withResult(page: Page, type: string, at = Date.now()) {
  await page.addInitScript(
    ([key, value]) => window.localStorage.setItem(key, value),
    [KEY, JSON.stringify({ type, at })],
  );
}

async function finishQuizAsInfp(page: Page) {
  await page.goto("/quiz");
  await page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" }).click();
  for (let i = 0; i < 7; i++) {
    await page.getByRole("radio").nth(1).check();
    await page.getByRole("button", { name: i === 6 ? "ดูเพื่อนของคุณ" : "ข้อต่อไป" }).click();
  }
  await expect(page).toHaveURL(/\/results\/infp$/);
}

test("a guest who just took the quiz is invited to take the character as a roommate", async ({
  page,
}) => {
  await finishQuizAsInfp(page);
  const prompt = page.getByRole("region", { name: /ชวน Kumo มาเป็นรูมเมทของคุณ/ });
  await expect(prompt).toBeVisible();
  await expect(prompt.getByRole("link", { name: "เข้าสู่ระบบด้วย Google" })).toHaveAttribute(
    "href",
    "/auth/google?next=%2Fresults%2Finfp",
  );
});

test("someone who opens a shared result without taking the quiz is not asked", async ({ page }) => {
  await page.goto("/results/infp");
  await expect(page.getByRole("heading", { level: 1, name: "You feel like Kumo." })).toBeVisible();
  await expect(page.getByRole("region", { name: /มาเป็นรูมเมทของคุณ/ })).toHaveCount(0);
});

test("a guest's room invites the roommate at the top of today's section", async ({ page }) => {
  await withResult(page, "ISFJ");
  await page.goto("/");
  const today = page.getByRole("region", { name: "วันนี้ของคุณ" });
  const prompt = today.getByRole("region", { name: /ชวน Charlotte มาเป็นรูมเมทของคุณ/ });
  await expect(prompt).toBeVisible();
  await expect(prompt.getByRole("link", { name: "เข้าสู่ระบบด้วย Google" })).toHaveAttribute(
    "href",
    "/auth/google?next=%2F",
  );
  // Only one sign-in button in the section.
  await expect(today.getByRole("link", { name: "เข้าสู่ระบบด้วย Google" })).toHaveCount(1);
});

test.describe("members", () => {
  const { url, key } = loadSupabaseEnv();
  test.skip(
    !url || !key || !adminClient(),
    "needs .env.local with the Supabase keys and the service role key",
  );

  let member: TestUser | null = null;
  test.beforeEach(async () => {
    member = await createTestUser();
  });
  test.afterEach(async () => {
    if (member) await deleteTestUser(member);
  });

  test("after signing in, the result from this browser is saved to the account", async ({
    page,
    context,
  }) => {
    await withResult(page, "ENFP");
    await signInBrowser(context, member!);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: /Penny/ })).toBeVisible();
    // No sign-in prompt for a member.
    await expect(page.getByRole("region", { name: /มาเป็นรูมเมทของคุณ/ })).toHaveCount(0);
    await expect
      .poll(async () => {
        const { data } = await adminClient()!
          .from("collect_events")
          .select("character_type")
          .eq("user_id", member!.id)
          .eq("kind", "quiz_result");
        return (data ?? []).map((row) => row.character_type);
      })
      .toEqual(["ENFP"]);
  });

  test("a member with nothing in this browser gets the room from their account", async ({
    page,
    context,
  }) => {
    const { client } = await signedInClient(member!);
    const { error } = await client.rpc("collect_record", {
      kind: "quiz_result",
      character_type: "ESTP",
    });
    expect(error).toBeNull();
    await signInBrowser(context, member!);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: /Axel/ })).toBeVisible();
  });
});
