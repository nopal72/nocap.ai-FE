"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ParticleCanvas from "@/components/ui/particlecanvas";

export function GoogleCallbackView() {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#06060A]">
      <ParticleCanvas />
      <main className="relative z-20 mx-6 w-full max-w-md text-center">
        <Suspense fallback={<LoadingState />}>
          <AuthCallbackContent />
        </Suspense>
      </main>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-[#1a2332] to-[#0f1419] p-12 shadow-2xl shadow-cyan-400/20">
      <h1 className="mb-4 text-2xl font-bold text-white">Authenticating...</h1>
      <p className="text-gray-400">Please wait while we securely log you in.</p>
    </div>
  );
}

/**
 * A client component to handle the redirect from Google Sign-In.
 * It takes the authorization code from the URL, sends it to the backend
 * to exchange for user data, stores the data, and redirects to the main app.
 */
function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [exchangeError, setExchangeError] = useState<string | null>(null);

  const code = searchParams.get("code");
  const authError = searchParams.get("error");

  // Derived during render: these do not need to be stored in state.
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
    const exchangeCodeForUserData = async (authCode: string) => {
      try {
        const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
        // This endpoint exchanges the Google auth code for user data.
        const response = await fetch(`${apiBaseUrl}/auth/callback/google`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ code: authCode }),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || "Failed to exchange code for user data.");
        }

        // The sign-in hooks now handle cookies, so we just need to redirect.
        // The backend should set the auth_token cookie.
        if (!cancelled) {
          router.push("/analyze");
        }
      } catch (err: unknown) {
        console.error("An error occurred during authentication:", err);
        if (!cancelled) {
          setExchangeError(err instanceof Error ? err.message : "Authentication failed.");
          setTimeout(() => router.push("/login?error=authentication_failed"), 3000);
        }
      }
    };

    exchangeCodeForUserData(code);

    return () => {
      cancelled = true;
    };
  }, [authError, code, router]);

  return (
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
  );
}
