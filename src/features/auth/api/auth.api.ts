import { authClient, getAuthErrorMessage } from "@/lib/auth";
import type { SignInParams, SignUpParams } from "../types/auth.types";

export type AuthActionResult = { ok: true } | { ok: false; error: string };
export type SignUpActionResult =
  | { ok: true; hasSession: boolean }
  | { ok: false; error: string };

/**
 * Authenticates a user with email and password via Better Auth HttpOnly cookies.
 */
export async function signInEmail({
  email,
  password,
  rememberMe,
}: SignInParams): Promise<AuthActionResult> {
  try {
    const { error } = await authClient.signIn.email({ email, password, rememberMe });

    if (error) {
      return {
        ok: false,
        error: getAuthErrorMessage(error, "An unknown error occurred."),
      };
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
 * Registers a new user with email and password via Better Auth HttpOnly cookies.
 */
export async function signUpEmail({
  email,
  name,
  password,
}: SignUpParams): Promise<SignUpActionResult> {
  try {
    const { data, error } = await authClient.signUp.email({ email, name, password });

    if (error) {
      return {
        ok: false,
        error: getAuthErrorMessage(error, "Failed to sign up."),
      };
    }

    const hasSession = Boolean(
      data &&
        typeof data === "object" &&
        (("session" in data && data.session) || ("token" in data && data.token))
    );

    return { ok: true, hasSession };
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
 * Fetches the current Better Auth session using HttpOnly cookies.
 */
export async function getSession(): Promise<{
  authenticated: boolean;
  session: unknown | null;
  user: unknown | null;
}> {
  const { data } = await authClient.getSession();

  if (data?.session) {
    return {
      authenticated: true,
      session: data.session,
      user: data.user ?? null,
    };
  }

  return { authenticated: false, session: null, user: null };
}

/**
 * Signs out the current user on the server so the HttpOnly session cookie is cleared.
 */
export async function signOut(): Promise<void> {
  try {
    const { error } = await authClient.signOut();

    if (error && error.message) {
      console.error("Sign out failed on server.", error.message);
    }
  } catch (err) {
    console.error("Sign out request failed.", err);
  }
}
