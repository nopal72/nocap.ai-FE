import { authClient, persistAuthToken } from "@/lib/auth";
import { hasAuthToken } from "@/lib/auth-token";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export const useAuth = () => {
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    const isAuthenticated = async () => {
      try {
        const { data } = await authClient.getSession();

        if (cancelled) return;

        if (data) {
          // Sync session token for Bearer API requests after OAuth or cookie-only sessions.
          if (!hasAuthToken() && data.session?.token) {
            persistAuthToken(data.session.token);
          }
          setIsLoading(false);
        } else {
          router.replace("/login");
        }
      } catch {
        if (!cancelled) {
          router.replace("/login");
        }
      }
    };
    isAuthenticated();

    return () => {
      cancelled = true;
    };
  }, [router]);

  return { isLoading };
};
