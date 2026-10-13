import type { Page } from "@playwright/test";

export type FakeUser = {
  id: string;
  email: string;
  user_metadata: Record<string, unknown>;
};

/**
 * Signs the browser in as `user` without Google: a session cookie in the shape
 * @supabase/ssr stores, and the two auth calls the menu makes answered locally.
 * Nothing reaches the real project.
 */
export async function fakeSignIn(page: Page, supabaseUrl: string, user: FakeUser) {
  const ref = new URL(supabaseUrl).hostname.split(".")[0];
  const fullUser = { aud: "authenticated", role: "authenticated", app_metadata: {}, ...user };
  const session = {
    access_token: "test-access-token",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    refresh_token: "test-refresh-token",
    user: fullUser,
  };
  const value = `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`;
  await page
    .context()
    .addCookies([{ name: `sb-${ref}-auth-token`, value, url: "http://localhost:3100" }]);
  await page.route(`${supabaseUrl}/auth/v1/user`, (route) => route.fulfill({ json: fullUser }));
  await page.route(`${supabaseUrl}/auth/v1/logout**`, (route) =>
    route.fulfill({ status: 204, body: "" }),
  );
}
