import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_TOKEN_COOKIE } from "@/lib/session-token";

// Routes that require an authenticated session. This is a cheap UX guard based
// on cookie presence only. The real session validation lives in the server-side
// DAL (`src/lib/dal.ts`), so a stale cookie never grants access to data.
const PROTECTED_ROUTES = ["/analyze", "/history", "/result"];

function matchesRoute(pathname: string, route: string) {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = Boolean(
    request.cookies.get(SESSION_TOKEN_COOKIE)?.value ??
    request.cookies.get("auth_token")?.value ??
    request.cookies.get("better-auth.session_token")?.value ??
    request.cookies.get("__Secure-better-auth.session_token")?.value
  );

  const isProtected = PROTECTED_ROUTES.some((route) => matchesRoute(pathname, route));

  if (isProtected && !hasSessionCookie) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
