"use client";

import { useState } from "react";
import { signInSocialGoogle } from "../api/auth-api";

/**
 * Custom hook for handling Google Sign-In logic.
 * It fetches a redirect URL from the backend and navigates the user to it.
 *
 * @returns An object containing:
 *  - `signIn`: A function to initiate the sign-in process.
 *  - `loading`: A boolean indicating if the sign-in process is in progress.
 *  - `error`: A string containing an error message if the sign-in failed, otherwise null.
 */
export const useGoogleSignIn = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = async () => {
    setLoading(true);
    setError(null);

    const result = await signInSocialGoogle(`${window.location.origin}/analyze`);

    if (!result.ok) {
      setError(result.error);
      setLoading(false);
    }
  };

  return { signIn, loading, error };
};
