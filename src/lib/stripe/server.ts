import "server-only";
import Stripe from "stripe";
import { keyMatchesMode, parseStripeMode, type StripeMode } from "./mode";

let client: Stripe | undefined;

export function stripeMode(): StripeMode {
  return parseStripeMode(process.env.STRIPE_MODE);
}

/** True when a key is set and fits STRIPE_MODE. Never throws, so pages can show a calm message. */
export function isStripeReady(): boolean {
  try {
    const key = process.env.STRIPE_API_KEY;
    return typeof key === "string" && keyMatchesMode(key, stripeMode());
  } catch {
    return false;
  }
}

/** The only way to reach Stripe. Refuses a key that does not match STRIPE_MODE. */
export function getStripeClient(): Stripe {
  const mode = stripeMode();
  const key = process.env.STRIPE_API_KEY;
  if (!key) throw new Error("STRIPE_API_KEY is not configured");
  if (!keyMatchesMode(key, mode)) throw new Error("STRIPE_API_KEY does not match STRIPE_MODE");
  client ??= new Stripe(key, { maxNetworkRetries: 2 });
  return client;
}
