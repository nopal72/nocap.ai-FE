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
 * Defines the structure for the sign-up function parameters.
 */
interface SignUpParams {
  email: string;
  name: string;
  password: string;
  rememberMe?: boolean;
}

/**
 * Custom hook for handling user sign-up logic.
 * It sends user data to the backend sign-up endpoint.
 *
 * @returns An object containing:
 *  - `signUp`: A function to initiate the sign-up process.
 *  - `loading`: A boolean indicating if the sign-up process is in progress.
 *  - `error`: A string containing an error message if sign-up failed, otherwise null.
 */
export const useSignUp = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const signUp = async ({ email, name, password }: SignUpParams) => {
    setLoading(true);
    setError(null);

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
        setError(getAuthErrorMessage(error, "Failed to sign up."));
        return;
      }

      const token = tokenFromHeader ?? extractAuthToken(null, data);
      if (token) {
        persistAuthToken(token);
        router.push("/analyze");
      } else {
        router.push("/login");
      }
    } catch (err: unknown) {
      setError(getAuthErrorMessage(err, "An unexpected error occurred."));
      console.error("An error occurred during sign-up:", err);
    } finally {
      setLoading(false);
    }
  };

  return { signUp, loading, error };
};
