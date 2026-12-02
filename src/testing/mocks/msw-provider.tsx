"use client";

import { useEffect, useState, type ReactNode } from "react";
import { env } from "@/config/env";
import { enableMocking } from "./enable-mocking";

/**
 * Starts MSW before rendering children, and only when mocking is explicitly
 * enabled. When disabled, this wrapper is never mounted (see the root layout).
 */
export function MswProvider({ children }: { children: ReactNode }) {
  const [isReady, setIsReady] = useState(!env.ENABLE_API_MOCKING);

  useEffect(() => {
    if (!env.ENABLE_API_MOCKING) return;

    let cancelled = false;

    enableMocking()
      .catch((error: unknown) => {
        console.error("Failed to start MSW", error);
      })
      .finally(() => {
        if (!cancelled) {
          setIsReady(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!isReady) {
    return null;
  }

  return <>{children}</>;
}
