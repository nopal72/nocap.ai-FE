"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "../api/auth.api";

export const useAuth = () => {
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    const checkSession = async () => {
      try {
        const data = await getSession();

        if (cancelled) return;

        if (!data?.session) {
          router.replace("/login");
        } else {
          setIsLoading(false);
        }
      } catch {
        if (!cancelled) {
          router.replace("/login");
        }
      }
    };

    checkSession();

    return () => {
      cancelled = true;
    };
  }, [router]);

  return { isLoading };
};
