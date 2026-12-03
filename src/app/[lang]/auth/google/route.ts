import { NextResponse } from "next/server";
import { publicOrigin } from "@/lib/auth/origin";
import { safeNext } from "@/lib/auth/safe-next";
import { createClient } from "@/lib/supabase/server";

/** /auth/google?next=/contents: sign in with Google in this window, then return to `next`. */
export async function GET(request: Request) {
  const origin = publicOrigin(request);
  const next = safeNext(new URL(request.url).searchParams.get("next"));

  const supabase = await createClient();
  if (supabase) {
    const callback = new URL("/auth/callback", origin);
    callback.searchParams.set("next", next);
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callback.toString(), skipBrowserRedirect: true },
    });
    if (!error && data.url) return NextResponse.redirect(data.url);
  }
  return NextResponse.redirect(new URL("/auth/complete?status=error", origin));
}
