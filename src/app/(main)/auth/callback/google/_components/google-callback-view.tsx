"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ParticleCanvas from "@/components/ui/particle-canvas";
import { exchangeGoogleCode } from "@/features/auth/api/auth-api";
import { formatApiErrorMessage, parseApiError } from "@/lib/api-error";

interface GoogleCallbackViewProps {
  code?: string;
  authError?: string;
}

export function GoogleCallbackView({ code, authError }: GoogleCallbackViewProps) {
  const router = useRouter();
  const [exchangeError, setExchangeError] = useState<string | null>(null);

  const error =
    authError != null
      ? `Authentication failed: ${authError}. Redirecting to login...`
      : code == null
        ? "Authorization code not found. Redirecting to login..."
        : exchangeError;

  useEffect(() => {
    if (authError != null || code == null) {
      const timer = setTimeout(() => router.push("/login"), 3000);
      return () => clearTimeout(timer);
    }

    let cancelled = false;

    const exchangeCodeForSession = async (authCode: string) => {
      try {
        await exchangeGoogleCode(authCode);
        if (!cancelled) {
          router.push("/analyze");
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setExchangeError(formatApiErrorMessage(parseApiError(err)));
          setTimeout(() => router.push("/login?error=authentication_failed"), 3000);
        }
      }
    };

    void exchangeCodeForSession(code);

    return () => {
      cancelled = true;
    };
  }, [authError, code, router]);

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#06060A]">
      <ParticleCanvas />
      <main className="relative z-20 mx-6 w-full max-w-md text-center">
        <div className="rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-[#1a2332] to-[#0f1419] p-12 shadow-2xl shadow-cyan-400/20">
          {error ? (
            <>
              <h1 className="mb-4 text-2xl font-bold text-red-500">Authentication Failed</h1>
              <p className="text-gray-400">{error}</p>
            </>
          ) : (
            <>
              <h1 className="mb-4 text-2xl font-bold text-white">Authenticating...</h1>
              <p className="text-gray-400">Please wait while we securely log you in.</p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
