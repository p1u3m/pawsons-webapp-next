import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import Stripe from "stripe";
import { adminClient } from "./helpers/admin";
import { loadSupabaseEnv } from "./helpers/env";
import { createTestUser, deleteTestUser, signInBrowser, type TestUser } from "./helpers/test-user";

const { url, key } = loadSupabaseEnv();
test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

const CART = "pawsons-cart-v1";
const stripeKey = process.env.STRIPE_API_KEY;
const hasStripe = Boolean(stripeKey?.startsWith("sk_test_"));

function seedCart(items: { slug: string; quantity: number }[]) {
  return (page: import("@playwright/test").Page) =>
    page.addInitScript(([k, v]) => localStorage.setItem(k, v), [CART, JSON.stringify(items)] as [
      string,
      string,
    ]);
}

test("cart: an empty cart is calm and points back to the shop", async ({ page }) => {
  await page.goto("/shop/cart");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByText("ตะกร้ายังว่างอยู่")).toBeVisible();
  await expect(page.getByRole("link", { name: "ไปเลือกของ" })).toHaveAttribute("href", "/shop");
});

test("cart: lines, free shipping and totals come from the database", async ({ page }) => {
  await seedCart([
    { slug: "infp-sticker", quantity: 2 },
    { slug: "intp-postcard", quantity: 1 },
  ])(page);
  await page.goto("/shop/cart");
  const lines = page.getByTestId("cart-line");
  await expect(lines).toHaveCount(2);
  await expect(lines.first()).toContainText("INFP");
  await expect(lines.first()).toContainText("฿118");
  await expect(page.getByTestId("cart-total")).toHaveText("฿197");
  await expect(page.getByTestId("cart-summary")).toContainText("ส่งฟรี");
});

test("cart: changing and removing lines updates the saved cart and the totals", async ({
  page,
}) => {
  await seedCart([
    { slug: "infp-sticker", quantity: 2 },
    { slug: "intp-postcard", quantity: 1 },
  ])(page);
  await page.goto("/shop/cart");
  await expect(page.getByTestId("cart-total")).toHaveText("฿197");
  await page.getByRole("button", { name: "เพิ่มจำนวน" }).first().click();
  await expect(page.getByTestId("cart-total")).toHaveText("฿256");
  expect(await page.evaluate((k) => localStorage.getItem(k), CART)).toContain('"quantity":3');
  await page.getByRole("button", { name: /เอา INTP.*ออกจากตะกร้า/ }).click();
  await expect(page.getByTestId("cart-line")).toHaveCount(1);
  await expect(page.getByTestId("cart-total")).toHaveText("฿177");
  await page.getByRole("button", { name: /เอา INFP.*ออกจากตะกร้า/ }).click();
  await expect(page.getByText("ตะกร้ายังว่างอยู่")).toBeVisible();
});

test("cart: a broken saved cart is cleaned up instead of breaking the page", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const broken of ["{not json", '"text"', '[{"slug":"Bad Slug","quantity":-3}]', "null"]) {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [CART, broken]);
    await page.goto("/shop/cart");
    await expect(page.getByText("ตะกร้ายังว่างอยู่")).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("cart: a product that is gone or short on stock is fixed with a note", async ({ page }) => {
  const admin = adminClient();
  test.skip(!admin, "needs SUPABASE_SERVICE_ROLE_KEY to create a product with little stock");
  const slug = `e2e-short-${randomUUID().slice(0, 8)}`;
  await admin!.from("shop_products").insert({
    slug,
    title: "E2E short",
    kind: "sticker",
    price_satang: 5900,
    stock_qty: 1,
    is_test: true,
  });
  try {
    await seedCart([
      { slug, quantity: 3 },
      { slug: "does-not-exist", quantity: 2 },
      { slug: "infp-sticker", quantity: 1 },
    ])(page);
    await page.goto("/shop/cart");
    await expect(page.getByText("ปรับตะกร้าตามของที่เหลืออยู่แล้ว")).toBeVisible();
    await expect(page.getByTestId("cart-line")).toHaveCount(2);
    await expect(page.getByTestId("cart-line").filter({ hasText: "E2E short" })).toContainText(
      "฿59",
    );
    const saved = JSON.parse((await page.evaluate((k) => localStorage.getItem(k), CART)) ?? "[]");
    expect(saved).toEqual(
      expect.arrayContaining([
        { slug, quantity: 1 },
        { slug: "infp-sticker", quantity: 1 },
      ]),
    );
    expect(saved).toHaveLength(2);
  } finally {
    await admin!.from("shop_products").delete().eq("slug", slug);
  }
});

test("cart: a visitor is asked to sign in before a code is checked, and sees no discount", async ({
  page,
}) => {
  const admin = adminClient();
  test.skip(!admin, "needs SUPABASE_SERVICE_ROLE_KEY to create a discount code");
  const code = `E2E${randomUUID().slice(0, 8).toUpperCase()}`;
  await admin!.from("discount_codes").insert({ code, kind: "percent", value: 10 });
  try {
    await seedCart([{ slug: "infp-sticker", quantity: 2 }])(page);
    await page.goto("/shop/cart");
    await expect(page.getByTestId("cart-total")).toHaveText("฿118");
    for (const typed of [code, "NOSUCHCODE"]) {
      await page.getByLabel("โค้ดส่วนลด").fill(typed);
      await page.getByRole("button", { name: "ใช้โค้ด" }).click();
      await expect(page.getByText("เข้าสู่ระบบก่อน")).toBeVisible();
      await expect(page.getByText("โค้ดนี้ใช้ไม่ได้")).toHaveCount(0);
      await expect(page.getByTestId("cart-discount")).toHaveCount(0);
      await expect(page.getByTestId("cart-total")).toHaveText("฿118");
    }
  } finally {
    await admin!.from("discount_codes").delete().eq("code", code);
  }
});

test("cart: signed in, a discount code takes money off, and a wrong one says so", async ({
  page,
  context,
}) => {
  const admin = adminClient();
  test.skip(!admin, "needs SUPABASE_SERVICE_ROLE_KEY to create a discount code");
  const user = await createTestUser();
  const code = `E2E${randomUUID().slice(0, 8).toUpperCase()}`;
  await admin!.from("discount_codes").insert({ code, kind: "percent", value: 10 });
  try {
    await signInBrowser(context, user);
    await seedCart([{ slug: "infp-sticker", quantity: 2 }])(page);
    await page.goto("/shop/cart");
    await expect(page.getByTestId("cart-total")).toHaveText("฿118");
    await page.getByLabel("โค้ดส่วนลด").fill("not a code!");
    await page.getByRole("button", { name: "ใช้โค้ด" }).click();
    await expect(page.getByText("โค้ดนี้ใช้ไม่ได้")).toBeVisible();
    await page.getByLabel("โค้ดส่วนลด").fill("NOSUCHCODE");
    await page.getByRole("button", { name: "ใช้โค้ด" }).click();
    await expect(page.getByText("โค้ดนี้ใช้ไม่ได้")).toBeVisible();
    await expect(page.getByTestId("cart-total")).toHaveText("฿118");
    await page.getByLabel("โค้ดส่วนลด").fill(code.toLowerCase());
    await page.getByRole("button", { name: "ใช้โค้ด" }).click();
    await expect(page.getByTestId("cart-discount")).toContainText("฿11.80");
    await expect(page.getByTestId("cart-total")).toHaveText("฿106.20");
  } finally {
    await deleteTestUser(user);
    await admin!.from("discount_codes").delete().eq("code", code);
  }
});

test("cart: paying without an account sends the visitor to sign in and back", async ({ page }) => {
  test.skip(!hasStripe, "needs a sandbox STRIPE_API_KEY in .env.local");
  await seedCart([{ slug: "infp-sticker", quantity: 1 }])(page);
  await page.goto("/shop/cart");
  await expect(page.getByTestId("cart-total")).toHaveText("฿59");
  const signIn = page.waitForRequest((r) => r.url().includes("/auth/google?next=%2Fshop%2Fcart"));
  await page.getByRole("button", { name: "ชำระเงิน" }).click();
  await signIn;
});

test.describe("signed in with real Stripe checkout", () => {
  let user: TestUser | null = null;
  let setupError = "";

  test.beforeAll(async () => {
    try {
      user = await createTestUser();
    } catch (error) {
      setupError = String(error);
    }
  });
  test.afterAll(async () => {
    if (user) await deleteTestUser(user);
  });

  test("paying opens a Stripe Checkout page for a pending order, with the cart emptied", async ({
    page,
    context,
  }) => {
    test.skip(!hasStripe || !user, setupError || "needs a sandbox STRIPE_API_KEY in .env.local");
    const admin = adminClient()!;
    await signInBrowser(context, user!);
    await seedCart([{ slug: "infp-sticker", quantity: 1 }])(page);
    await page.goto("/shop/cart");
    await expect(page.getByTestId("cart-total")).toHaveText("฿59");
    await page.getByRole("button", { name: "ชำระเงิน" }).click();
    await page.waitForURL(/checkout\.stripe\.com/, { timeout: 45_000 });

    const { data: orders } = await admin
      .from("shop_orders")
      .select("id,status,total_satang,stripe_session_id,stripe_checkout_url,stock_reserved")
      .eq("user_id", user!.id);
    expect(orders).toHaveLength(1);
    expect(orders![0].status).toBe("pending");
    expect(orders![0].total_satang).toBe(5900);
    expect(orders![0].stripe_session_id).toMatch(/^cs_test_/);
    expect(orders![0].stripe_checkout_url).toContain("checkout.stripe.com");
    expect(orders![0].stock_reserved).toBe(true);

    await new Stripe(stripeKey!).checkout.sessions
      .expire(orders![0].stripe_session_id!)
      .catch(() => {});
  });
});
