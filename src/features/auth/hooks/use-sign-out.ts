"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { signOut as signOutApi } from "../api/auth-api";

/**
 * Signs the user out even when the backend request fails, so the UI never gets
 * stuck in an authenticated-looking state.
 */
export const useSignOut = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const signOut = async () => {
    setLoading(true);

    try {
      await signOutApi();
    } finally {
      setLoading(false);
      router.replace("/");
      router.refresh();
    }
  };

  return { signOut, loading };
};
