"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { env } from "@/config/env";

const MswProvider = dynamic(
  () => import("@/testing/mocks/msw-provider").then((module) => module.MswProvider),
  { ssr: false }
);

/**
 * Composes app-wide client providers. MSW is loaded lazily so its worker and
 * handlers never ship to users when mocking is disabled.
 */
export function Providers({ children }: { children: ReactNode }) {
  if (!env.ENABLE_API_MOCKING) {
    return <>{children}</>;
  }

  return <MswProvider>{children}</MswProvider>;
}
