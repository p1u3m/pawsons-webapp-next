import { test, expect, type Page } from "@playwright/test";
import { loadSupabaseEnv } from "./helpers/env";
import { adminClient } from "./helpers/admin";
import {
  createTestUser,
  deleteTestUser,
  signInBrowser,
  signedInClient,
  type TestUser,
} from "./helpers/test-user";

const { url, key } = loadSupabaseEnv();
test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

const KEY = "pawsons:quiz-result";

/** Give this browser a saved quiz result, so the home page shows the room. */
async function withResult(page: Page, type: string) {
  await page.addInitScript(
    ([k, value]) => window.localStorage.setItem(k, value),
    [KEY, JSON.stringify({ type, at: Date.now() })],
  );
}

/** Taps the shop tab in the bottom bar (phones) and returns the window it opens. */
async function openShopWindow(page: Page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .getByRole("navigation", { name: "Mobile Bottom Navigation" })
    .getByRole("link", { name: "ร้านค้า" })
    .click();
  const dialog = page.getByRole("dialog", { name: "ร้านค้า" });
  await expect(dialog).toBeVisible();
  return dialog;
}

/** Coins straight into the ledger, as if the member had checked in on earlier days. */
async function grantCoins(user: TestUser, days: number) {
  const today = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
  const rows = Array.from({ length: days }, (_, i) => {
    const d = new Date(`${today}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 10 - i * 2); // spread out, so no streak forms
    return { user_id: user.id, delta: 1, reason: "checkin", day: d.toISOString().slice(0, 10) };
  });
  const { error } = await adminClient()!.from("coin_ledger").insert(rows);
  expect(error).toBeNull();
}

test("anonymous visitors cannot check in", async ({ request }) => {
  const res = await request.post(`${url}/rest/v1/rpc/coin_checkin`, {
    headers: { apikey: key!, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    data: {},
  });
  expect([401, 403]).toContain(res.status());
});

test("a visitor sees the check-in invitation at home and the decorations behind the shop tab, with no way to buy", async ({
  page,
}) => {
  await withResult(page, "INFP");
  await page.goto("/");
  await expect(page.getByText("เช็กอินทุกวัน รับวันละ 1 เหรียญ")).toBeVisible();
  // The items are swapped in the shop's bag now, not on the home page.
  await expect(page.getByRole("button", { name: /^แลก/ })).toHaveCount(0);

  await page.goto("/");
  await openShopWindow(page);
  await page
    .getByRole("dialog", { name: "ร้านค้า" })
    .getByRole("link", { name: /ของแต่งห้อง/ })
    .click();
  await expect(page).toHaveURL(/\/shop\/coins$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ของแต่งห้อง");
  // A page of the site like the merch shop: the site's own bars stay.
  await expect(page.getByRole("navigation", { name: "Mobile Bottom Navigation" })).toBeVisible();
  await expect(page.getByRole("button", { name: "ปิดร้าน" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "เข้าสู่ระบบเพื่อเก็บเหรียญ" })).toBeVisible();

  // A visitor can look at an item up close; the sheet asks them to sign in instead of swapping.
  await page.getByRole("button", { name: /^ดอกไม้ 3 เหรียญ$/ }).click();
  const sheet = page.getByRole("dialog", { name: "ดอกไม้" });
  await expect(sheet.getByRole("link", { name: "เข้าสู่ระบบเพื่อแลก" })).toBeVisible();
  await expect(sheet.getByRole("button", { name: /^แลก/ })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
});

test("the shop tab opens a window with merch and room decorations, each on its own page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/characters");
  const dialog = await openShopWindow(page);
  await expect(dialog.getByRole("link")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await openShopWindow(page);
  await dialog.getByRole("link", { name: /ของจากเพื่อน ๆ/ }).click();
  await expect(page).toHaveURL(/\/shop$/);
  await expect(dialog).toHaveCount(0);

  await openShopWindow(page);
  await dialog.getByRole("link", { name: /ของแต่งห้อง/ }).click();
  await expect(page).toHaveURL(/\/shop\/coins$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ของแต่งห้อง");
});

test("on a computer the shop tab drops down a small menu, not a full screen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/characters");
  const tab = page.getByRole("navigation", { name: "Main Navigation" }).getByRole("link", {
    name: "ร้านค้า",
  });
  await tab.click();
  await expect(tab).toHaveAttribute("aria-expanded", "true");
  const menu = page.getByRole("dialog", { name: "ร้านค้า" });
  await expect(menu).toBeVisible();
  const box = (await menu.boundingBox())!;
  expect(box.width).toBeLessThan(400);
  const tabBox = (await tab.boundingBox())!;
  expect(box.y).toBeGreaterThan(tabBox.y + tabBox.height);

  // A click outside closes it; the page underneath stays where it was.
  await page.mouse.click(100, 600);
  await expect(menu).toHaveCount(0);
  await expect(page).toHaveURL(/\/characters$/);

  await tab.click();
  await menu.getByRole("link", { name: /ของแต่งห้อง/ }).click();
  await expect(page).toHaveURL(/\/shop\/coins$/);
});

test("the shop picker closes by itself when another tab is tapped", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/characters");
  const bar = page.getByRole("navigation", { name: "Mobile Bottom Navigation" });
  const dialog = await openShopWindow(page);
  await bar.getByRole("link", { name: "บ้าน" }).click();
  await expect(page).toHaveURL(/\/houses$/);
  await expect(dialog).toHaveCount(0);

  // The tab of the page already open closes it too.
  await openShopWindow(page);
  await bar.getByRole("link", { name: "บ้าน" }).click();
  await expect(dialog).toHaveCount(0);

  await page.setViewportSize({ width: 1280, height: 800 });
  const top = page.getByRole("navigation", { name: "Main Navigation" });
  await top.getByRole("link", { name: "ร้านค้า" }).click();
  await expect(dialog).toBeVisible();
  await top.getByRole("link", { name: "คอนเทนต์" }).click();
  await expect(page).toHaveURL(/\/contents$/);
  await expect(dialog).toHaveCount(0);
});

test.describe("members", () => {
  let user: TestUser | null = null;

  test.beforeEach(async () => {
    test.skip(!adminClient(), "needs SUPABASE_SERVICE_ROLE_KEY to make a test user");
    user = await createTestUser();
  });

  test.afterEach(async () => {
    if (user) await deleteTestUser(user);
    user = null;
  });

  test("checks in once a day and cannot spend coins it does not have", async () => {
    const { client } = await signedInClient(user!);
    const first = await client.rpc("coin_checkin");
    expect(first.error).toBeNull();
    expect(first.data?.[0]).toMatchObject({ added: 1, balance: 1, streak: 1 });
    const again = await client.rpc("coin_checkin");
    expect(again.data?.[0]).toMatchObject({ added: 0, balance: 1 });

    const poor = await client.rpc("coin_buy", { item: "room-blossom" });
    expect(poor.error?.message).toBe("not enough coins");
    const direct = await client
      .from("coin_ledger")
      .insert({ user_id: user!.id, delta: 50, reason: "checkin", day: "2020-01-01" });
    expect(direct.error).not.toBeNull();

    await grantCoins(user!, 2);
    const bought = await client.rpc("coin_buy", { item: "room-blossom" });
    expect(bought.error).toBeNull();
    expect(bought.data?.[0]).toMatchObject({ balance: 0 });
    const twice = await client.rpc("coin_buy", { item: "room-blossom" });
    expect(twice.error).not.toBeNull();
  });

  test("checks in at home, swaps coins in the shop's bag, places the item", async ({
    page,
    context,
  }) => {
    await grantCoins(user!, 1);
    await signInBrowser(context, user!);
    await withResult(page, "INFP");
    await page.goto("/");

    const button = page.getByRole("button", { name: "รับเหรียญวันนี้" });
    await expect(button).toBeEnabled();
    await expect(page.getByTestId("coin-balance")).toHaveText("1");
    await button.click();
    await expect(page.getByRole("status").filter({ hasText: "ได้ 1 เหรียญ" })).toBeVisible();
    await expect(page.getByRole("button", { name: "รับเหรียญวันนี้แล้ว" })).toBeDisabled();
    await expect(page.getByTestId("coin-balance")).toHaveText("2");
    await expect(page.getByRole("listitem", { name: /เช็กอินแล้ว/ })).toHaveCount(1);

    // The room has no coin badge; the card's goal (the cheapest item, 2 coins) leads to the shop.
    const room = page.locator("section[aria-labelledby=room-title]");
    await expect(room.getByRole("link", { name: /เหรียญ/ })).toHaveCount(0);
    await page.getByRole("link", { name: "แลกต้นกล้าได้แล้ว!" }).click();
    await expect(page).toHaveURL(/\/shop\/coins$/);
    await expect(page.getByTestId("menu-coins")).toHaveText("2");

    // Tapping an item opens it up close; the swap takes one more tap.
    await page.getByRole("button", { name: /^ต้นกล้า 2 เหรียญ$/ }).click();
    await page.getByRole("button", { name: "แลกต้นกล้า 2 เหรียญ" }).click();
    await expect(page.getByRole("dialog", { name: "ต้นกล้า" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^ต้นกล้า มีแล้ว$/ })).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "ได้ต้นกล้าแล้ว" })).toBeVisible();
    await expect(page.getByTestId("menu-coins")).toHaveText("0");

    await page.goto("/");
    await expect(page.locator("[data-room-item=room-seedling]")).toBeVisible();
    await expect(page.getByRole("button", { name: "รับเหรียญวันนี้แล้ว" })).toBeDisabled();

    // Taking it out of the room keeps it in the bag.
    await page.goto("/shop/coins/room");
    const place = page.getByRole("button", { name: "วางต้นกล้าในห้อง" });
    await expect(place).toHaveAttribute("aria-pressed", "true");
    const saved = page.waitForResponse(
      (r) => r.url().includes("/rest/v1/member_items") && r.request().method() === "PATCH",
    );
    await place.click();
    await expect(place).toHaveAttribute("aria-pressed", "false");
    expect((await saved).ok()).toBe(true);
    await page.reload();
    await expect(place).toHaveAttribute("aria-pressed", "false");
    await page.goto("/");
    await expect(page.getByRole("button", { name: "รับเหรียญวันนี้แล้ว" })).toBeVisible();
    await expect(page.locator("[data-room-item=room-seedling]")).toHaveCount(0);
  });
});
