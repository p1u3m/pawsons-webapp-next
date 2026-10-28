import { test, expect } from "@playwright/test";
import type Stripe from "stripe";
import {
  CHECKOUT_LIFETIME_SECONDS,
  assertOrderAddsUp,
  buildSessionParams,
  createOrderSession,
  expectedTotal,
  releaseOrderCoupon,
  linesSubtotal,
  type CheckoutLine,
  type CheckoutOrder,
} from "../src/lib/shop/checkout";
import { checkoutMessage } from "../src/lib/shop/messages";

const COUPON = "pawsons-11111111-1111-4111-8111-111111111111";

const lines: CheckoutLine[] = [
  { title: "INFP · Sticker", unit_price_satang: 5900, quantity: 2 },
  { title: "INTP · Postcard", unit_price_satang: 7900, quantity: 1 },
];

function orderWith(discount: number): CheckoutOrder {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    user_id: "22222222-2222-4222-8222-222222222222",
    email: "a@example.test",
    subtotal_satang: 19700,
    discount_satang: discount,
    discount_code: discount ? "SAVE" : null,
    total_satang: 19700 - discount,
  };
}

function fakeStripe(failSession = false) {
  const calls = {
    coupon: null as Stripe.CouponCreateParams | null,
    couponOptions: null as unknown,
    session: null as Stripe.Checkout.SessionCreateParams | null,
    sessionOptions: null as unknown,
    deleted: [] as string[],
  };
  const stripe = {
    coupons: {
      create: async (params: Stripe.CouponCreateParams, options: unknown) => {
        calls.coupon = params;
        calls.couponOptions = options;
        return { id: params.id };
      },
      del: async (id: string) => {
        calls.deleted.push(id);
        return { id, deleted: true };
      },
    },
    checkout: {
      sessions: {
        create: async (params: Stripe.Checkout.SessionCreateParams, options: unknown) => {
          if (failSession) throw new Error("boom");
          calls.session = params;
          calls.sessionOptions = options;
          return { id: "cs_test", url: "https://pay.test/cs_test" };
        },
      },
    },
  } as unknown as Stripe;
  return { stripe, calls };
}

test("the order must add up before Stripe is asked for money", () => {
  expect(linesSubtotal(lines)).toBe(19700);
  expect(expectedTotal(lines, 1970)).toBe(17730);
  expect(() => assertOrderAddsUp(orderWith(0), lines)).not.toThrow();
  expect(() => assertOrderAddsUp(orderWith(1970), lines)).not.toThrow();
  expect(() => assertOrderAddsUp({ ...orderWith(0), total_satang: 19701 }, lines)).toThrow(
    /add up/,
  );
  expect(() => assertOrderAddsUp({ ...orderWith(0), subtotal_satang: 100 }, lines)).toThrow(
    /add up/,
  );
  expect(() => assertOrderAddsUp(orderWith(0), [])).toThrow(/add up/);
});

test("the session asks for card and PromptPay, a Thai address and phone, and half an hour", () => {
  const params = buildSessionParams({
    order: orderWith(0),
    lines,
    origin: "https://shop.example.com",
    testMode: true,
    couponId: null,
    nowSeconds: 1_000_000,
  });
  expect(params.mode).toBe("payment");
  expect(params.currency).toBe("thb");
  expect(params.allowed_payment_method_types).toEqual(["card", "promptpay"]);
  expect(params.shipping_address_collection?.allowed_countries).toEqual(["TH"]);
  expect(params.phone_number_collection?.enabled).toBe(true);
  expect(params.expires_at).toBe(1_000_000 + CHECKOUT_LIFETIME_SECONDS);
  expect(CHECKOUT_LIFETIME_SECONDS).toBeGreaterThanOrEqual(30 * 60 + 1);
  expect(params.client_reference_id).toBe("11111111-1111-4111-8111-111111111111");
  expect(params.customer_email).toBe("a@example.test");
  expect(params.metadata).toEqual({
    app: "pawsons-next",
    order_id: "11111111-1111-4111-8111-111111111111",
    user_id: "22222222-2222-4222-8222-222222222222",
  });
  // The payment itself carries the order too, so it can be found and refunded in Stripe.
  expect(params.payment_intent_data?.metadata).toEqual({
    app: "pawsons-next",
    order_id: "11111111-1111-4111-8111-111111111111",
  });
  expect(params.success_url).toBe(
    "https://shop.example.com/shop/order-result?order=11111111-1111-4111-8111-111111111111",
  );
  expect(params.cancel_url).toBe(
    "https://shop.example.com/shop/orders/11111111-1111-4111-8111-111111111111",
  );
  expect(params.line_items?.map((l) => [l.price_data?.unit_amount, l.quantity])).toEqual([
    [5900, 2],
    [7900, 1],
  ]);
  expect(params.line_items?.[0].price_data?.product_data?.name).toBe(
    "INFP · Sticker (สินค้าทดสอบ)",
  );
  expect(params).not.toHaveProperty("discounts");
  const live = buildSessionParams({
    order: orderWith(0),
    lines,
    origin: "https://shop.example.com",
    testMode: false,
    couponId: "co_1",
    nowSeconds: 1,
  });
  expect(live.line_items?.[0].price_data?.product_data?.name).toBe("INFP · Sticker");
  expect(live.discounts).toEqual([{ coupon: "co_1" }]);
});

test("what Stripe will charge equals the order total, with and without a discount", async () => {
  for (const discount of [0, 1970, 500, 18700]) {
    const { stripe, calls } = fakeStripe();
    const order = orderWith(discount);
    await createOrderSession(stripe, {
      order,
      lines,
      origin: "http://localhost:3100",
      testMode: true,
    });
    const charged =
      calls.session!.line_items!.reduce(
        (sum, item) => sum + item.price_data!.unit_amount! * item.quantity!,
        0,
      ) - (calls.coupon?.amount_off ?? 0);
    expect(charged, `discount ${discount}`).toBe(order.total_satang);
  }
});

test("a coupon is made once for a discount and never for none, with idempotency keys", async () => {
  const none = fakeStripe();
  await createOrderSession(none.stripe, {
    order: orderWith(0),
    lines,
    origin: "http://x.test",
    testMode: true,
  });
  expect(none.calls.coupon).toBeNull();

  const some = fakeStripe();
  const result = await createOrderSession(some.stripe, {
    order: orderWith(1970),
    lines,
    origin: "http://x.test",
    testMode: true,
  });
  expect(some.calls.coupon).toMatchObject({
    amount_off: 1970,
    currency: "thb",
    duration: "once",
    max_redemptions: 1,
  });
  expect(result.couponId).toBe(COUPON);
  expect(some.calls.coupon?.id).toBe(COUPON);
  expect(some.calls.session?.discounts).toEqual([{ coupon: COUPON }]);
  expect(some.calls.couponOptions).toEqual({
    idempotencyKey: "coupon-11111111-1111-4111-8111-111111111111",
  });
  expect(some.calls.sessionOptions).toEqual({
    idempotencyKey: "order-11111111-1111-4111-8111-111111111111",
  });
});

test("the coupon is removed again when the session cannot be made, and nothing is asked when the order is wrong", async () => {
  const failing = fakeStripe(true);
  await expect(
    createOrderSession(failing.stripe, {
      order: orderWith(1970),
      lines,
      origin: "http://x.test",
      testMode: true,
    }),
  ).rejects.toThrow("boom");
  expect(failing.calls.deleted).toEqual([COUPON]);

  const wrong = fakeStripe();
  await expect(
    createOrderSession(wrong.stripe, {
      order: { ...orderWith(1970), total_satang: 1 },
      lines,
      origin: "http://x.test",
      testMode: true,
    }),
  ).rejects.toThrow(/add up/);
  expect(wrong.calls.coupon).toBeNull();
  expect(wrong.calls.session).toBeNull();
});

test("every way checkout can fail has a calm Thai message without an em dash", () => {
  for (const reason of [
    "not_ready",
    "empty",
    "not_signed_in",
    "invalid_code",
    "unavailable",
    "too_many_pending",
    "stripe_error",
    "error",
  ] as const) {
    const message = checkoutMessage(reason);
    expect(message.length, reason).toBeGreaterThan(10);
    expect(message, reason).not.toContain("—");
  }
});

test("a cancelled order's coupon is removed by the order id, and a failure is ignored", async () => {
  const ok = fakeStripe();
  await releaseOrderCoupon(ok.stripe, "11111111-1111-4111-8111-111111111111");
  expect(ok.calls.deleted).toEqual([COUPON]);

  const stripe = {
    coupons: {
      del: async () => {
        throw new Error("No such coupon");
      },
    },
  } as unknown as Stripe;
  await expect(
    releaseOrderCoupon(stripe, "11111111-1111-4111-8111-111111111111"),
  ).resolves.toBeUndefined();
});
