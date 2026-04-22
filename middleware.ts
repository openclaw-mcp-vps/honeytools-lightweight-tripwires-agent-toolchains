import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ACCESS_COOKIE_NAME } from "@/lib/paywall";

function unauthorizedRedirect(request: NextRequest) {
  const redirectUrl = new URL("/", request.url);
  redirectUrl.searchParams.set("locked", "1");
  return NextResponse.redirect(redirectUrl);
}

export function middleware(request: NextRequest) {
  const access = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
  const path = request.nextUrl.pathname;

  if (path.startsWith("/dashboard") && access !== "granted") {
    return unauthorizedRedirect(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"]
};
