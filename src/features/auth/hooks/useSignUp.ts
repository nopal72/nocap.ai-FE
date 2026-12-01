"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signUpEmail } from "../api/auth.api";
import type { SignUpParams } from "../types/auth.types";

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

  const signUp = async (params: SignUpParams) => {
    setLoading(true);
    setError(null);

    try {
      const result = await signUpEmail(params);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      router.push(result.hasSession ? "/analyze" : "/login");
    } finally {
      setLoading(false);
    }
  };

  return { signUp, loading, error };
};
