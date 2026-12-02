import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "@/config/env";

const SESSION_COOKIE_NAMES = [
  "auth_token",
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
] as const;

export interface ServerAuthStatus {
  isAuthenticated: boolean;
}

interface SessionResponse {
  session?: unknown;
  user?: unknown;
}

/**
 * Server-side Data Access Layer (DAL) helper. It validates the session against
 * the backend instead of trusting the mere presence of a cookie. If the backend
 * is unreachable, it falls back to cookie presence to avoid locking users out
 * of the UI; the backend still authorizes every data request.
 */
export const getServerAuthStatus = cache(async (): Promise<ServerAuthStatus> => {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join("; ");

  if (!cookieHeader) {
    return { isAuthenticated: false };
  }

  try {
    const response = await fetch(`${env.BACKEND_URL}/api/auth/get-session`, {
      headers: { cookie: cookieHeader },
      cache: "no-store",
    });

    if (!response.ok) {
      return { isAuthenticated: false };
    }

    const data = (await response.json()) as SessionResponse;
    return { isAuthenticated: Boolean(data?.session) };
  } catch {
    const hasSessionCookie = SESSION_COOKIE_NAMES.some((name) =>
      Boolean(cookieStore.get(name)?.value)
    );
    return { isAuthenticated: hasSessionCookie };
  }
});

/**
 * Server-side session guard that redirects unauthenticated requests to `/login`.
 */
export const verifySession = cache(async (): Promise<{ isAuthenticated: true }> => {
  const { isAuthenticated } = await getServerAuthStatus();

  if (!isAuthenticated) {
    redirect("/login");
  }

  return { isAuthenticated: true };
});
