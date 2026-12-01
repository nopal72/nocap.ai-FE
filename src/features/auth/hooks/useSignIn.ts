"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInEmail } from "../api/auth.api";
import type { SignInParams } from "../types/auth.types";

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

  const signIn = async (params: SignInParams) => {
    setLoading(true);
    setError(null);

    try {
      const result = await signInEmail(params);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      router.push("/analyze");
    } finally {
      setLoading(false);
    }
  };

  return { signIn, loading, error };
};
