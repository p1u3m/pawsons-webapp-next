import { existsSync } from "node:fs";

/** Playwright does not read .env.local; the Next dev server does. Load it for the spec files. */
export function loadSupabaseEnv() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}
