import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/config/env";

const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
  "auth_token",
] as const;

/**
 * Proxies incoming client requests to the backend API, forwarding HttpOnly
 * session cookies and attaching an Authorization Bearer header when needed.
 */
export async function handleBffProxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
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

  const sessionToken = SESSION_COOKIE_NAMES.map(
    (name) => cookieStore.get(name)?.value
  ).find((value) => Boolean(value && value.trim().length > 0));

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
  } else if (sessionToken) {
    headers.set("Authorization", `Bearer ${sessionToken}`);
  }

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const rawBody = hasBody ? await request.arrayBuffer() : undefined;

  const backendResponse = await fetch(targetUrl, {
    method: request.method,
    headers,
    body: rawBody && rawBody.byteLength > 0 ? rawBody : undefined,
    cache: "no-store",
  });

  const responseHeaders = new Headers();
  const responseContentType = backendResponse.headers.get("content-type");
  if (responseContentType) {
    responseHeaders.set("Content-Type", responseContentType);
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

  const isNullBodyStatus =
    backendResponse.status === 204 || backendResponse.status === 304;
  const responseBody = isNullBodyStatus ? null : await backendResponse.arrayBuffer();

  return new NextResponse(responseBody, {
    status: backendResponse.status,
    headers: responseHeaders,
  });
}
