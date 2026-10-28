import { test, expect } from "@playwright/test";
import { adminClient } from "./helpers/admin";
import { useAdminAndMember } from "./helpers/test-admin";
import { signInBrowser } from "./helpers/test-user";

const users = useAdminAndMember();

test("an admin finds a member by email and makes them an admin", async ({ page, context }) => {
  const member = users.member!;
  await signInBrowser(context, users.admin!);
  await page.goto(`/admin/members?q=${encodeURIComponent(member.email)}`);
  await expect(page.getByRole("table").getByText(member.email)).toBeVisible();
  await page.getByRole("combobox", { name: `บทบาทของ ${member.email}` }).selectOption("admin");
  await page.getByRole("button", { name: `บันทึกบทบาทของ ${member.email}` }).click();
  await expect
    .poll(async () => {
      const { data } = await adminClient()!
        .from("profiles")
        .select("role")
        .eq("id", member.id)
        .single();
      return data?.role;
    })
    .toBe("admin");
  await adminClient()!.from("profiles").update({ role: "user" }).eq("id", member.id);
});

test("an admin cannot change their own role from the list", async ({ page, context }) => {
  const admin = users.admin!;
  await signInBrowser(context, admin);
  await page.goto(`/admin/members?q=${encodeURIComponent(admin.email)}`);
  await expect(page.getByRole("table").getByText(admin.email)).toBeVisible();
  await expect(page.getByRole("combobox", { name: `บทบาทของ ${admin.email}` })).toHaveCount(0);
  await expect(page.getByTestId("own-role")).toHaveText("แอดมิน (คุณ)");
});
