"use client";

import { useEffect, useState } from "react";
import { getSession } from "../api/auth.api";

/**
 * Checks session state via `getSession()` without reading client-side tokens.
 */
export function useIsAuthenticated(): boolean {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const checkSession = async () => {
      try {
        const data = await getSession();
        if (!cancelled) {
          setIsAuthenticated(Boolean(data?.session));
        }
      } catch {
        if (!cancelled) {
          setIsAuthenticated(false);
        }
      }
    };

    checkSession();

    return () => {
      cancelled = true;
    };
  }, []);

  return isAuthenticated;
}
