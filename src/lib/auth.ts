import { createAuthClient } from "better-auth/client";
import { env } from "@/config/env";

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
