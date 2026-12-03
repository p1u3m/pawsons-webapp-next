import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LANG, isLang, LANG_COOKIE, LANG_COOKIE_OPTIONS, type Lang } from "@/lib/i18n/lang";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/env";

// A type slug is exactly four letters (/characters/INFP). Anything else under
// these paths, such as /characters/06_INFP.png, is a file and is left alone.
const TYPE_PAGE = /^\/(characters|results|share)\/[A-Za-z]{4}$/;

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /en/shop or /th/shop: a link in one language. Remember it, then show the plain address.
  const first = pathname.split("/")[1];
  if (isLang(first)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(first.length + 1) || "/";
    const redirect = NextResponse.redirect(url, 307);
    redirect.cookies.set(LANG_COOKIE, first, LANG_COOKIE_OPTIONS);
    return redirect;
  }

  // Character pages only exist in lowercase (/characters/infp); send /characters/INFP there.
  const lower = pathname.toLowerCase();
  if (lower !== pathname && TYPE_PAGE.test(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = lower;
    return NextResponse.redirect(url, 308);
  }

  // Admin pages are Thai only; every other page in the visitor's language.
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const cookie = request.cookies.get(LANG_COOKIE)?.value;
  const lang: Lang = isAdmin ? "th" : isLang(cookie) ? cookie : DEFAULT_LANG;
  const target = request.nextUrl.clone();
  target.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;

  if (isAdmin) return guardAdmin(request, target);
  return NextResponse.rewrite(target);
}

/**
 * First lock on /admin: visitors go to sign in, members go home. The pages and actions
 * check again, and the database decides in the end (RLS and the admin_* functions).
 */
async function guardAdmin(request: NextRequest, target: URL) {
  let response = NextResponse.rewrite(target, { request });
  if (!supabaseUrl || !supabaseKey) return redirectTo(request, "/", response);
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.rewrite(target, { request });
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
  // Every page, so each is shown in the visitor's language. Not the Stripe webhook (/api),
  // Next's own files, or files with an extension (pictures, fonts, icons).
  matcher: ["/((?!api/|_next/|.*\\.[^/]+$).*)"],
};
