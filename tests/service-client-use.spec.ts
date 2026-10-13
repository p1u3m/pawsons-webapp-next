import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

test("only the Stripe webhook route may import the service-role client", () => {
  const importers = files("src")
    .filter((file) => /\.(ts|tsx)$/.test(file))
    .filter((file) => /supabase\/service["']/.test(readFileSync(file, "utf8")))
    .map((file) => file.replaceAll("\\", "/"));
  expect(importers).toEqual(["src/app/api/stripe/webhook/route.ts"]);
});

test("nothing outside scripts and the service client reads the service role key", () => {
  const readers = files("src")
    .filter((file) => /\.(ts|tsx)$/.test(file))
    .filter((file) => readFileSync(file, "utf8").includes("SUPABASE_SERVICE_ROLE_KEY"))
    .map((file) => file.replaceAll("\\", "/"));
  expect(readers).toEqual(["src/lib/supabase/service.ts"]);
});
