"use client";

import { authClient, getAuthErrorMessage } from "@/lib/auth";
import { useState } from "react";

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

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/analyze`,
      });

      if (error) {
        setError(getAuthErrorMessage(error, "Failed to sign in with Google."));
        console.error("An error occurred during sign-in:", error);
        setLoading(false);
        return;
      }
    } catch (err: unknown) {
      setError(getAuthErrorMessage(err, "An unexpected error occurred during Google sign-in."));
      console.error("An error occurred during sign-in:", err);
      setLoading(false);
    }
  };

  return { signIn, loading, error };
};
