import { NextResponse, type NextRequest } from "next/server";

// A type slug is exactly four letters (/characters/INFP). Anything else under
// these paths, such as /characters/06_INFP.png, is a file and is left alone.
const TYPE_PAGE = /^\/(characters|results|share)\/[A-Za-z]{4}$/;

// Character pages only exist in lowercase (/characters/infp); send /characters/INFP there.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const lower = pathname.toLowerCase();
  if (lower === pathname || !TYPE_PAGE.test(pathname)) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = lower;
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/characters/:type", "/results/:type", "/share/:type"],
};
