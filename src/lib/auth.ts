import { createAuthClient } from "better-auth/client";

/**
 * All auth traffic goes through the same-origin BFF proxy so the session cookie
 * is stored for the frontend origin instead of the backend origin. The proxy
 * forwards `/api/proxy/api/auth/*` to `${BACKEND_URL}/api/auth/*`.
 */
export const authClient = createAuthClient({
  basePath: "/api/proxy/api/auth",
  fetchOptions: {
    credentials: "include",
  },
});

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
