import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const SESSION_COOKIE_NAMES = [
  "auth_token",
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
] as const;

export interface ServerAuthStatus {
  isAuthenticated: boolean;
}

/**
 * Server-side Data Access Layer (DAL) helper to check authentication status
 * from request cookies without exposing raw token values to Client Components.
 */
export const getServerAuthStatus = cache(async (): Promise<ServerAuthStatus> => {
  const cookieStore = await cookies();
  const isAuthenticated = SESSION_COOKIE_NAMES.some((name) =>
    Boolean(cookieStore.get(name)?.value)
  );

  return { isAuthenticated };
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
