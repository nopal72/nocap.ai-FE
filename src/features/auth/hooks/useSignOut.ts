"use client";

import { useRouter } from "next/navigation";
import { signOut as signOutApi } from "../api/auth.api";

export const useSignOut = () => {
  const router = useRouter();

  const signOut = async () => {
    await signOutApi();
    router.push("/");
  };

  return { signOut };
};
