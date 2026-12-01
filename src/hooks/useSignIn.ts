"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  authClient,
  extractAuthToken,
  getAuthErrorMessage,
  persistAuthToken,
} from "@/lib/auth";

/**
 * Defines the structure for the sign-in function parameters.
 */
interface SignInParams {
  email: string;
  password: string;
  rememberMe?: boolean;
}

/**
 * Custom hook for handling user sign-in logic with email and password.
 * It sends user credentials to the backend sign-in endpoint.
 *
 * @returns An object containing:
 *  - `signIn`: A function to initiate the sign-in process.
 *  - `loading`: A boolean indicating if the sign-in process is in progress.
 *  - `error`: A string containing an error message if sign-in failed, otherwise null.
 */
export const useSignIn = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const signIn = async ({ email, password, rememberMe }: SignInParams) => {
    setLoading(true);
    setError(null);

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
        setError(getAuthErrorMessage(error, "An unknown error occurred."));
        return;
      }

      if (!tokenFromHeader) {
        persistAuthToken(extractAuthToken(null, data));
      }

      router.push("/analyze");
    } catch (e: unknown) {
      setError(getAuthErrorMessage(e, "An unexpected error occurred during sign-in."));
    } finally {
      setLoading(false);
    }
  };

  return { signIn, loading, error };
};
