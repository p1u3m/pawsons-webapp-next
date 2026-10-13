import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import Stripe from "stripe";
import {
  handleStripeEvent,
  type MarkPaidArgs,
  type MarkPaidResult,
  type WebhookDeps,
} from "../src/lib/shop/webhook";
import { adminClient } from "./helpers/admin";
import { loadSupabaseEnv } from "./helpers/env";
import { createTestUser, deleteTestUser, type TestUser } from "./helpers/test-user";

const ORDER = "33333333-3333-4333-8333-333333333333";

function fakeDeps(result: MarkPaidResult = "paid", expired = true) {
  const calls = { paid: [] as MarkPaidArgs[], expired: [] as [string, string][] };
  const deps: WebhookDeps = {
    markPaid: async (args) => {
      calls.paid.push(args);
      return result;
    },
    expire: async (orderId, sessionId) => {
      calls.expired.push([orderId, sessionId]);
      return expired;
    },
  };
  return { deps, calls };
}

function session(over: Record<string, unknown> = {}) {
  return {
    id: "cs_test_1",
    payment_status: "paid",
    amount_total: 5900,
    currency: "thb",
    metadata: { app: "pawsons-next", order_id: ORDER },
    customer_details: { email: "buyer@example.test", name: "Ada Card", phone: "0812345678" },
    collected_information: {
      shipping_details: {
        name: "Ada Ship",
        address: {
          line1: "1 Road",
          line2: null,
          city: "Bangkok",
          state: "TH-10",
          postal_code: "10110",
          country: "TH",
        },
      },
    },
    ...over,
  };
}

const event = (type: string, object: unknown) => ({ type, data: { object } });

test("events that are not about checkout, or not ours, are ignored without touching anything", async () => {
  const { deps, calls } = fakeDeps();
  for (const e of [
    event("customer.created", session()),
    event("checkout.session.completed", session({ metadata: {} })),
    event("checkout.session.completed", session({ metadata: { app: "pawsons", order_id: ORDER } })),
    event(
      "checkout.session.completed",
      session({ metadata: { app: "pawsons-next", order_id: "nope" } }),
    ),
    event("checkout.session.completed", session({ currency: "usd" })),
    event("checkout.session.completed", session({ amount_total: null })),
    event(
      "checkout.session.expired",
      session({ metadata: { purpose: "shop_test_order", order_id: ORDER } }),
    ),
  ]) {
    const outcome = await handleStripeEvent(e, deps);
    expect(outcome.status, e.type).toBe(200);
    expect(outcome.body).toHaveProperty("ignored");
  }
  expect(calls.paid).toEqual([]);
  expect(calls.expired).toEqual([]);
});

test("a paid session marks the order paid with the buyer's address", async () => {
  const { deps, calls } = fakeDeps("paid");
  for (const type of ["checkout.session.completed", "checkout.session.async_payment_succeeded"]) {
    const outcome = await handleStripeEvent(event(type, session()), deps);
    expect(outcome).toEqual({ status: 200, body: { state: "paid" } });
  }
  expect(calls.paid).toHaveLength(2);
  expect(calls.paid[0]).toEqual({
    orderId: ORDER,
    sessionId: "cs_test_1",
    amountTotal: 5900,
    email: "buyer@example.test",
    name: "Ada Ship",
    phone: "0812345678",
    address: {
      line1: "1 Road",
      line2: null,
      city: "Bangkok",
      state: "TH-10",
      postal_code: "10110",
      country: "TH",
    },
  });
});

test("an unpaid session (PromptPay not scanned yet) waits for the async event", async () => {
  const { deps, calls } = fakeDeps();
  const outcome = await handleStripeEvent(
    event("checkout.session.completed", session({ payment_status: "unpaid" })),
    deps,
  );
  expect(outcome).toEqual({ status: 200, body: { state: "pending" } });
  expect(calls.paid).toEqual([]);
});

test("whatever the database says about a payment is answered with 200 so Stripe stops retrying", async () => {
  for (const result of ["already_paid", "amount_mismatch", "canceled"] as const) {
    const { deps } = fakeDeps(result);
    const outcome = await handleStripeEvent(event("checkout.session.completed", session()), deps);
    expect(outcome, result).toEqual({ status: 200, body: { state: result } });
  }
  for (const result of ["not_found", "session_mismatch"] as const) {
    const { deps } = fakeDeps(result);
    const outcome = await handleStripeEvent(event("checkout.session.completed", session()), deps);
    expect(outcome.status, result).toBe(200);
    expect(outcome.body).toEqual({ ignored: result });
  }
});

test("a database failure is not swallowed, so Stripe sends the event again", async () => {
  const deps: WebhookDeps = {
    markPaid: async () => {
      throw new Error("db down");
    },
    expire: async () => {
      throw new Error("db down");
    },
  };
  await expect(
    handleStripeEvent(event("checkout.session.completed", session()), deps),
  ).rejects.toThrow("db down");
  await expect(
    handleStripeEvent(event("checkout.session.expired", session()), deps),
  ).rejects.toThrow("db down");
});

test("an expired session or a failed payment cancels the order once", async () => {
  for (const type of ["checkout.session.expired", "checkout.session.async_payment_failed"]) {
    const first = fakeDeps("paid", true);
    expect(await handleStripeEvent(event(type, session()), first.deps)).toEqual({
      status: 200,
      body: { state: "canceled" },
    });
    expect(first.calls.expired).toEqual([[ORDER, "cs_test_1"]]);
    const again = fakeDeps("paid", false);
    expect(await handleStripeEvent(event(type, session()), again.deps)).toEqual({
      status: 200,
      body: { state: "unchanged" },
    });
  }
});

// The rest runs the real route against the real database with events signed the way Stripe signs them.
const { url } = loadSupabaseEnv();
const secret = process.env.STRIPE_WEBHOOK_SECRET;

test.describe("signed requests to /api/stripe/webhook", () => {
  const admin = adminClient();
  test.skip(
    !url || !admin || !secret,
    "needs .env.local with the service role key and STRIPE_WEBHOOK_SECRET",
  );

  const signer = new Stripe("sk_test_unused");
  let user: TestUser | null = null;
  const slugs: string[] = [];

  test.beforeAll(async () => {
    user = await createTestUser();
  });
  test.afterAll(async () => {
    if (user) await deleteTestUser(user);
    for (const slug of slugs) await admin!.from("shop_products").delete().eq("slug", slug);
  });

  async function seedOrder(status: "pending" | "canceled" = "pending") {
    const slug = `e2e-wh-${randomUUID().slice(0, 8)}`;
    slugs.push(slug);
    // Stock 3 means 2 pieces are held by the order below (it started at 5).
    await admin!
      .from("shop_products")
      .insert({
        slug,
        title: "E2E webhook",
        kind: "sticker",
        price_satang: 5900,
        stock_qty: 3,
        is_test: true,
      });
    const id = randomUUID();
    const sessionId = `cs_test_e2e_${randomUUID().slice(0, 8)}`;
    await admin!.from("shop_orders").insert({
      id,
      user_id: user!.id,
      status,
      subtotal_satang: 11800,
      total_satang: 11800,
      stripe_session_id: sessionId,
      stock_reserved: status === "pending",
    });
    await admin!
      .from("shop_order_items")
      .insert({
        order_id: id,
        product_slug: slug,
        title: "E2E webhook",
        unit_price_satang: 5900,
        quantity: 2,
      });
    return { id, sessionId, slug };
  }

  function post(
    request: import("@playwright/test").APIRequestContext,
    body: unknown,
    signature?: string,
  ) {
    const payload = JSON.stringify(body);
    const header =
      signature ?? signer.webhooks.generateTestHeaderString({ payload, secret: secret! });
    return request.post("/api/stripe/webhook", {
      data: payload,
      headers: { "content-type": "application/json", "stripe-signature": header },
    });
  }

  const checkout = (
    type: string,
    id: string,
    sessionId: string,
    over: Record<string, unknown> = {},
  ) => ({
    id: `evt_${randomUUID().slice(0, 8)}`,
    object: "event",
    type,
    data: {
      object: session({
        id: sessionId,
        amount_total: 11800,
        metadata: { app: "pawsons-next", order_id: id },
        ...over,
      }),
    },
  });

  async function orderOf(id: string) {
    const { data } = await admin!.from("shop_orders").select("*").eq("id", id).single();
    const { data: events } = await admin!
      .from("shop_order_events")
      .select("kind")
      .eq("order_id", id);
    return { order: data!, events: (events ?? []).map((e) => e.kind) };
  }

  test("a missing or wrong signature is refused", async ({ request }) => {
    const body = checkout("checkout.session.completed", ORDER, "cs_x");
    const none = await request.post("/api/stripe/webhook", {
      data: JSON.stringify(body),
      headers: { "content-type": "application/json" },
    });
    expect(none.status()).toBe(400);
    const wrong = await post(request, body, "t=1,v1=deadbeef");
    expect(wrong.status()).toBe(400);
  });

  test("an event of another kind is accepted and ignored", async ({ request }) => {
    const res = await post(request, {
      id: "evt_1",
      object: "event",
      type: "customer.created",
      data: { object: {} },
    });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ ignored: "event" });
  });

  test("payment marks the order paid with the address, and a repeat changes nothing", async ({
    request,
  }) => {
    const { id, sessionId } = await seedOrder();
    const event = checkout("checkout.session.completed", id, sessionId);
    const first = await post(request, event);
    expect(first.status()).toBe(200);
    expect(await first.json()).toEqual({ state: "paid" });
    const { order, events } = await orderOf(id);
    expect(order.status).toBe("paid");
    expect(order.customer_name).toBe("Ada Ship");
    expect(order.phone).toBe("0812345678");
    expect(order.shipping_address.postal_code).toBe("10110");
    expect(order.paid_at).not.toBeNull();
    expect(events.filter((k) => k === "paid")).toHaveLength(1);
    const again = await post(request, event);
    expect(await again.json()).toEqual({ state: "already_paid" });
    expect((await orderOf(id)).events.filter((k) => k === "paid")).toHaveLength(1);
  });

  test("a wrong amount does not pay the order and is recorded", async ({ request }) => {
    const { id, sessionId } = await seedOrder();
    const res = await post(
      request,
      checkout("checkout.session.completed", id, sessionId, { amount_total: 100 }),
    );
    expect(await res.json()).toEqual({ state: "amount_mismatch" });
    const { order, events } = await orderOf(id);
    expect(order.status).toBe("pending");
    expect(events).toContain("amount_mismatch");
  });

  test("an unpaid PromptPay session waits, then the later event pays it", async ({ request }) => {
    const { id, sessionId } = await seedOrder();
    const waiting = await post(
      request,
      checkout("checkout.session.completed", id, sessionId, { payment_status: "unpaid" }),
    );
    expect(await waiting.json()).toEqual({ state: "pending" });
    expect((await orderOf(id)).order.status).toBe("pending");
    const paid = await post(
      request,
      checkout("checkout.session.async_payment_succeeded", id, sessionId),
    );
    expect(await paid.json()).toEqual({ state: "paid" });
    expect((await orderOf(id)).order.status).toBe("paid");
  });

  test("an expired session cancels the order and returns the stock once", async ({ request }) => {
    const { id, sessionId, slug } = await seedOrder();
    const event = checkout("checkout.session.expired", id, sessionId);
    expect(await (await post(request, event)).json()).toEqual({ state: "canceled" });
    const stock = async () =>
      (await admin!.from("shop_products").select("stock_qty").eq("slug", slug).single()).data!
        .stock_qty;
    expect((await orderOf(id)).order.status).toBe("canceled");
    expect(await stock()).toBe(5);
    expect(await (await post(request, event)).json()).toEqual({ state: "unchanged" });
    expect(await stock()).toBe(5);
  });

  test("an expiry after payment does not cancel a paid order", async ({ request }) => {
    const { id, sessionId, slug } = await seedOrder();
    await post(request, checkout("checkout.session.completed", id, sessionId));
    const res = await post(request, checkout("checkout.session.expired", id, sessionId));
    expect(await res.json()).toEqual({ state: "unchanged" });
    expect((await orderOf(id)).order.status).toBe("paid");
    expect(
      (await admin!.from("shop_products").select("stock_qty").eq("slug", slug).single()).data!
        .stock_qty,
    ).toBe(3);
  });

  test("money that arrives after a cancel never re-opens the order", async ({ request }) => {
    const { id, sessionId } = await seedOrder("canceled");
    const res = await post(request, checkout("checkout.session.completed", id, sessionId));
    expect(await res.json()).toEqual({ state: "canceled" });
    const { order, events } = await orderOf(id);
    expect(order.status).toBe("canceled");
    expect(events).toContain("paid_after_cancel");
  });

  test("a session from another app in the same Stripe account is left alone", async ({
    request,
  }) => {
    const { id, sessionId } = await seedOrder();
    const res = await post(
      request,
      checkout("checkout.session.completed", id, sessionId, {
        metadata: { purpose: "shop_test_order", order_id: id },
      }),
    );
    expect((await res.json()).ignored).toBeTruthy();
    expect((await orderOf(id)).order.status).toBe("pending");
  });
});
