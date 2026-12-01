import {
  authClient,
  extractAuthToken,
  getAuthErrorMessage,
  persistAuthToken,
} from "@/lib/auth";
import { clearAuthToken, hasAuthToken } from "@/lib/auth-token";
import type { SignInParams, SignUpParams } from "../types/auth.types";

export type AuthActionResult = { ok: true } | { ok: false; error: string };
export type SignUpActionResult =
  | { ok: true; hasToken: boolean }
  | { ok: false; error: string };

/**
 * Authenticates a user with email and password and persists the session token.
 */
export async function signInEmail({
  email,
  password,
  rememberMe,
}: SignInParams): Promise<AuthActionResult> {
  try {
    let tokenFromHeader: string | null = null;
    const { data, error } = await authClient.signIn.email(
      { email, password, rememberMe },
      {
        onSuccess: (ctx) => {
          tokenFromHeader = extractAuthToken(ctx.response.headers, ctx.data);
          persistAuthToken(tokenFromHeader);
        },
      }
    );

    if (error) {
      return {
        ok: false,
        error: getAuthErrorMessage(error, "An unknown error occurred."),
      };
    }

    if (!tokenFromHeader) {
      persistAuthToken(extractAuthToken(null, data));
    }

    return { ok: true };
  } catch (e: unknown) {
    return {
      ok: false,
      error: getAuthErrorMessage(e, "An unexpected error occurred during sign-in."),
    };
  }
}

/**
 * Registers a new user with email and password and persists any returned token.
 */
export async function signUpEmail({
  email,
  name,
  password,
}: SignUpParams): Promise<SignUpActionResult> {
  try {
    let tokenFromHeader: string | null = null;
    const { data, error } = await authClient.signUp.email(
      { email, name, password },
      {
        onSuccess: (ctx) => {
          tokenFromHeader = extractAuthToken(ctx.response.headers, ctx.data);
          persistAuthToken(tokenFromHeader);
        },
      }
    );

    if (error) {
      return {
        ok: false,
        error: getAuthErrorMessage(error, "Failed to sign up."),
      };
    }

    const token = tokenFromHeader ?? extractAuthToken(null, data);
    if (token) {
      persistAuthToken(token);
    }

    return { ok: true, hasToken: Boolean(token) };
  } catch (err: unknown) {
    console.error("An error occurred during sign-up:", err);
    return {
      ok: false,
      error: getAuthErrorMessage(err, "An unexpected error occurred."),
    };
  }
}

/**
 * Initiates Google OAuth sign-in via Better Auth.
 */
export async function signInSocialGoogle(callbackURL: string): Promise<AuthActionResult> {
  try {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL,
    });

    if (error) {
      console.error("An error occurred during sign-in:", error);
      return {
        ok: false,
        error: getAuthErrorMessage(error, "Failed to sign in with Google."),
      };
    }

    return { ok: true };
  } catch (err: unknown) {
    console.error("An error occurred during sign-in:", err);
    return {
      ok: false,
      error: getAuthErrorMessage(err, "An unexpected error occurred during Google sign-in."),
    };
  }
}

/**
 * Fetches the current Better Auth session and syncs the bearer token cookie if needed.
 */
export async function getSession(): Promise<{ authenticated: boolean }> {
  const { data } = await authClient.getSession();

  if (data) {
    // Sync session token for Bearer API requests after OAuth or cookie-only sessions.
    if (!hasAuthToken() && data.session?.token) {
      persistAuthToken(data.session.token);
    }
    return { authenticated: true };
  }

  return { authenticated: false };
}

/**
 * Signs out the current user on the server and always clears client token state.
 */
export async function signOut(): Promise<void> {
  try {
    const { error } = await authClient.signOut();

    if (error && error.message) {
      // Even if the server fails, the user is logged out on the client.
      console.error("Sign out failed on server.", error.message);
    }
  } catch (err) {
    console.error("Sign out request failed.", err);
  } finally {
    clearAuthToken();
  }
}

/**
 * Checks whether a client-side auth token is currently stored.
 */
export function hasClientAuthToken(): boolean {
  return hasAuthToken();
}
