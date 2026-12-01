import { createAuthClient } from "better-auth/client";
import { env } from "@/config/env";
import { setAuthToken } from "./auth-token";

const baseURL =
  env.NEXT_PUBLIC_BETTER_AUTH_URL ||
  env.NEXT_PUBLIC_BASE_URL ||
  undefined;

export const authClient = createAuthClient({
  ...(baseURL ? { baseURL } : {}),
  basePath: "/api/auth",
  fetchOptions: {
    credentials: "include",
  },
});

/**
 * Extracts a session bearer token from Better Auth response headers or payload.
 */
export function extractAuthToken(
  headers?: Headers | null,
  data?: unknown
): string | null {
  const headerToken = headers?.get("set-auth-token");
  if (headerToken && headerToken.trim().length > 0) {
    return headerToken;
  }

  if (data && typeof data === "object" && "token" in data) {
    const bodyToken = (data as { token?: unknown }).token;
    if (typeof bodyToken === "string" && bodyToken.trim().length > 0) {
      return bodyToken;
    }
  }

  return null;
}

/**
 * Persists the auth token in the client cookie used by proxy middleware and API client.
 */
export function persistAuthToken(token: string | null): void {
  if (token) {
    setAuthToken(token);
  }
}

/**
 * Formats Better Auth or unexpected errors into a user-facing message.
 */
export function getAuthErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object") {
    const errObj = error as { message?: unknown; hint?: unknown };
    if (typeof errObj.message === "string" && errObj.message.trim().length > 0) {
      if (typeof errObj.hint === "string" && errObj.hint.trim().length > 0) {
        return `${errObj.message} (${errObj.hint})`;
      }
      return errObj.message;
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}
