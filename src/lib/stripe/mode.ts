export type StripeMode = "sandbox" | "live";

/** STRIPE_MODE from the environment: empty means sandbox, anything unknown is a mistake. */
export function parseStripeMode(raw: string | undefined): StripeMode {
  if (raw === undefined || raw === "") return "sandbox";
  if (raw === "sandbox" || raw === "live") return raw;
  throw new Error("STRIPE_MODE must be sandbox or live");
}

/** A secret or restricted key made for this mode: test keys for sandbox, live keys for live. */
export function keyMatchesMode(key: string, mode: StripeMode): boolean {
  return (mode === "sandbox" ? /^(sk|rk)_test_/ : /^(sk|rk)_live_/).test(key);
}
