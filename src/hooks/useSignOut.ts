"use client";

import { authClient } from "@/lib/auth";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

export const useSignOut = () => {
  const router = useRouter();

  const signOut = async () => {
    try {
      const { error } = await authClient.signOut();

      if (error && error.message) {
        // Even if the server fails, the user is logged out on the client.
        console.error("Sign out failed on server.", error.message);
      }
    } catch (err) {
      console.error("Sign out request failed.", err);
    } finally {
      // Remove the token from cookies and local storage.
      Cookies.remove("auth_token", { path: "/" });
      Cookies.remove("auth_token");
      localStorage.removeItem("auth_token");
      localStorage.removeItem("session_token");

      // Always redirect after attempting to sign out.
      router.push("/");
    }
  };

  return { signOut };
};
