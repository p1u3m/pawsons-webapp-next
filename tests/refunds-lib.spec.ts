import { test, expect } from "@playwright/test";
import type Stripe from "stripe";
import { refundInStripe, type RefundableOrder } from "../src/lib/shop/refunds";

type Refund = { id: string; amount: number; status: string };

/** A Stripe stand-in that records what was asked of it. */
function fakeStripe({
  sessionIntent = "pi_from_session",
  existing = [] as Refund[],
  created = { id: "re_new", amount: 11800, status: "succeeded" } as Refund,
} = {}) {
  const calls: { kind: string; args: unknown[] }[] = [];
  const stripe = {
    checkout: {
      sessions: {
        retrieve: async (...args: unknown[]) => {
          calls.push({ kind: "session", args });
          return { payment_intent: sessionIntent };
        },
      },
    },
    refunds: {
      list: async (...args: unknown[]) => {
        calls.push({ kind: "list", args });
        return { data: existing };
      },
      create: async (...args: unknown[]) => {
        calls.push({ kind: "create", args });
        return created;
      },
    },
  };
  return { stripe: stripe as unknown as Stripe, calls };
}

const order: RefundableOrder = {
  id: "0d1c2b3a-0000-4000-8000-000000000001",
  total_satang: 11800,
  stripe_session_id: "cs_test_1",
  stripe_payment_intent: null,
};

test("a refund finds the payment through the session and refunds exactly the total, once", async () => {
  const { stripe, calls } = fakeStripe();
  const result = await refundInStripe(stripe, order);
  expect(result).toEqual({
    ok: true,
    refundId: "re_new",
    amount: 11800,
    paymentIntent: "pi_from_session",
  });
  const create = calls.find((c) => c.kind === "create")!;
  expect(create.args[0]).toEqual({
    payment_intent: "pi_from_session",
    amount: 11800,
    metadata: { app: "pawsons-next", order_id: order.id },
  });
  expect(create.args[1]).toEqual({ idempotencyKey: `pawsons-refund-${order.id}` });
});

test("a stored payment intent is used without asking for the session", async () => {
  const { stripe, calls } = fakeStripe();
  await refundInStripe(stripe, { ...order, stripe_payment_intent: "pi_stored" });
  expect(calls.some((c) => c.kind === "session")).toBe(false);
  expect(
    (calls.find((c) => c.kind === "create")!.args[0] as { payment_intent: string }).payment_intent,
  ).toBe("pi_stored");
});

test("a full refund already made in the Dashboard is recorded, not repeated", async () => {
  const { stripe, calls } = fakeStripe({
    existing: [{ id: "re_dashboard", amount: 11800, status: "succeeded" }],
  });
  const result = await refundInStripe(stripe, order);
  expect(result).toMatchObject({ ok: true, refundId: "re_dashboard", amount: 11800 });
  expect(calls.some((c) => c.kind === "create")).toBe(false);
});

test("a partial refund made elsewhere is left for a person to sort out", async () => {
  const { stripe, calls } = fakeStripe({
    existing: [{ id: "re_part", amount: 5000, status: "succeeded" }],
  });
  expect(await refundInStripe(stripe, order)).toEqual({ ok: false, reason: "partly_refunded" });
  expect(calls.some((c) => c.kind === "create")).toBe(false);
});

test("no payment, or a refund Stripe did not accept, is reported", async () => {
  const none = fakeStripe({ sessionIntent: null as unknown as string });
  expect(await refundInStripe(none.stripe, order)).toEqual({ ok: false, reason: "no_payment" });
  const failed = fakeStripe({ created: { id: "re_bad", amount: 11800, status: "failed" } });
  expect(await refundInStripe(failed.stripe, order)).toEqual({ ok: false, reason: "failed" });
});
