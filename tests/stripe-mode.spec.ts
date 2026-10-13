import { test, expect } from "@playwright/test";
import { keyMatchesMode, parseStripeMode } from "../src/lib/stripe/mode";

test("parseStripeMode defaults to sandbox and refuses anything else", () => {
  expect(parseStripeMode(undefined)).toBe("sandbox");
  expect(parseStripeMode("")).toBe("sandbox");
  expect(parseStripeMode("sandbox")).toBe("sandbox");
  expect(parseStripeMode("live")).toBe("live");
  for (const bad of ["test", "LIVE", "production", " live"]) {
    expect(() => parseStripeMode(bad), bad).toThrow(/STRIPE_MODE/);
  }
});

test("keyMatchesMode pairs test keys with sandbox and live keys with live", () => {
  expect(keyMatchesMode("sk_test_abc", "sandbox")).toBe(true);
  expect(keyMatchesMode("rk_test_abc", "sandbox")).toBe(true);
  expect(keyMatchesMode("sk_live_abc", "sandbox")).toBe(false);
  expect(keyMatchesMode("sk_live_abc", "live")).toBe(true);
  expect(keyMatchesMode("sk_test_abc", "live")).toBe(false);
  expect(keyMatchesMode("pk_test_abc", "sandbox")).toBe(false);
  expect(keyMatchesMode("", "sandbox")).toBe(false);
});
