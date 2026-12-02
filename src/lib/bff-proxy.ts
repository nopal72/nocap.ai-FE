import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/config/env";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function isSameOriginRequest(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    // Non-browser clients and same-origin navigations do not send Origin.
    return true;
  }

  try {
    return new URL(origin).origin === request.nextUrl.origin;
  } catch {
    return false;
  }
}

function readSetCookies(headers: Headers): string[] {
  const withGetSetCookie = headers as Headers & {
    getSetCookie?: () => string[];
  };

  if (typeof withGetSetCookie.getSetCookie === "function") {
    return withGetSetCookie.getSetCookie();
  }

  const single = headers.get("set-cookie");
  return single ? [single] : [];
}

/**
 * Copies backend cookies to the frontend origin. `Domain` is stripped because
 * the backend domain must not own cookies set by the BFF. On plain HTTP the
 * `Secure` flag and `__Secure-` prefix are removed, and `SameSite=None` is
 * downgraded to `Lax`, otherwise browsers reject the session cookie in local
 * development.
 */
function forwardSetCookies(
  backendResponse: Response,
  request: NextRequest,
  responseHeaders: Headers
): void {
  const isHttps = request.nextUrl.protocol === "https:";

  for (const rawCookie of readSetCookies(backendResponse.headers)) {
    let cookie = rawCookie.replace(/;\s*domain=[^;]*/gi, "");
    if (!isHttps) {
      cookie = cookie
        .replace(/^__Secure-/, "")
        .replace(/;\s*secure/gi, "")
        .replace(/;\s*samesite=none/gi, "; SameSite=Lax");
    }
    responseHeaders.append("Set-Cookie", cookie);
  }
}

/**
 * Proxies client requests to the backend API, forwarding session cookies and
 * preserving the response cookies on the frontend origin.
 */
export async function handleBffProxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  if (!SAFE_METHODS.has(request.method) && !isSameOriginRequest(request)) {
    return NextResponse.json(
      {
        status: 403,
        message: "Cross-origin request blocked.",
        code: "FORBIDDEN_ORIGIN",
      },
      { status: 403 }
    );
  }

  const { path } = await context.params;
  const baseUrl = env.BACKEND_URL.replace(/\/+$/, "");
  const targetUrl = `${baseUrl}/${path.join("/")}${request.nextUrl.search}`;

  const cookieStore = await cookies();
  const cookieHeader =
    cookieStore
      .getAll()
      .map((cookie) => `${cookie.name}=${cookie.value}`)
      .join("; ") ||
    request.headers.get("cookie") ||
    "";

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) {
    headers.set("Content-Type", contentType);
  }
  if (cookieHeader) {
    headers.set("Cookie", cookieHeader);
  }

  const incomingAuth = request.headers.get("authorization");
  if (incomingAuth) {
    headers.set("Authorization", incomingAuth);
  }

  // better-auth validates the Origin on mutating requests once cookies are
  // present. Server-side fetch does not add one, so forward the browser origin
  // (or the BFF origin when the browser sent `Origin: null`).
  const incomingOrigin = request.headers.get("origin");
  headers.set(
    "Origin",
    incomingOrigin && incomingOrigin !== "null" ? incomingOrigin : request.nextUrl.origin
  );

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const rawBody = hasBody ? await request.arrayBuffer() : undefined;

  const backendResponse = await fetch(targetUrl, {
    method: request.method,
    headers,
    body: rawBody && rawBody.byteLength > 0 ? rawBody : undefined,
    cache: "no-store",
    redirect: "manual",
  });

  const responseHeaders = new Headers();
  const responseContentType = backendResponse.headers.get("content-type");
  if (responseContentType) {
    responseHeaders.set("Content-Type", responseContentType);
  }

  const location = backendResponse.headers.get("location");
  if (location) {
    responseHeaders.set("Location", location);
  }

  const retryAfter = backendResponse.headers.get("retry-after");
  if (retryAfter) {
    responseHeaders.set("Retry-After", retryAfter);
  }

  backendResponse.headers.forEach((value, key) => {
    if (key.toLowerCase().startsWith("x-ratelimit-")) {
      responseHeaders.set(key, value);
    }
  });

  forwardSetCookies(backendResponse, request, responseHeaders);

  const isNullBodyStatus = backendResponse.status === 204 || backendResponse.status === 304;
  const responseBody = isNullBodyStatus ? null : await backendResponse.arrayBuffer();

  return new NextResponse(responseBody, {
    status: backendResponse.status,
    headers: responseHeaders,
  });
}
