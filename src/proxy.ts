import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/env";

// A type slug is exactly four letters (/characters/INFP). Anything else under
// these paths, such as /characters/06_INFP.png, is a file and is left alone.
const TYPE_PAGE = /^\/(characters|results|share)\/[A-Za-z]{4}$/;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return guardAdmin(request);

  // Character pages only exist in lowercase (/characters/infp); send /characters/INFP there.
  const lower = pathname.toLowerCase();
  if (lower === pathname || !TYPE_PAGE.test(pathname)) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = lower;
  return NextResponse.redirect(url, 308);
}

/**
 * First lock on /admin: visitors go to sign in, members go home. The pages and actions
 * check again, and the database decides in the end (RLS and the admin_* functions).
 */
async function guardAdmin(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!supabaseUrl || !supabaseKey) return redirectTo(request, "/", response);
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    const next = request.nextUrl.pathname + request.nextUrl.search;
    return redirectTo(request, `/auth/google?next=${encodeURIComponent(next)}`, response);
  }
  const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (data?.role !== "admin") return redirectTo(request, "/", response);
  return response;
}

/** A redirect that keeps any refreshed session cookies. */
function redirectTo(request: NextRequest, target: string, from: NextResponse) {
  const redirect = NextResponse.redirect(new URL(target, request.url));
  from.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

export const config = {
  matcher: ["/characters/:type", "/results/:type", "/share/:type", "/admin", "/admin/:path*"],
};
