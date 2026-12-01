import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes that require an authenticated session.
const PROTECTED_ROUTES = ["/analyze", "/history", "/result"];

// Routes that should send an already-authenticated user to the dashboard.
const AUTH_ROUTES = ["/login", "/signup"];

function matchesRoute(pathname: string, route: string) {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token =
    request.cookies.get("auth_token")?.value ??
    request.cookies.get("better-auth.session_token")?.value ??
    request.cookies.get("__Secure-better-auth.session_token")?.value;
  const isAuthenticated = Boolean(token);

  const isProtected = PROTECTED_ROUTES.some((route) => matchesRoute(pathname, route));
  const isAuthRoute = AUTH_ROUTES.includes(pathname);

  if (isProtected && !isAuthenticated) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/analyze", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
