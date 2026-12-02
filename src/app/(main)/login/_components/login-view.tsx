"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail } from "lucide-react";
import { AuthCard } from "@/features/auth/components/auth-card";
import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button";
import { PasswordField } from "@/features/auth/components/password-field";
import { useGoogleSignIn } from "@/features/auth/hooks/use-google-sign-in";
import { useIsAuthenticated } from "@/features/auth/hooks/use-is-authenticated";
import { useSignIn } from "@/features/auth/hooks/use-sign-in";

export function LoginView() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const { signIn: googleSignIn, loading: googleLoading, error: googleError } = useGoogleSignIn();
  const { signIn, loading, error } = useSignIn();
  const isAuthenticated = useIsAuthenticated();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/analyze");
    }
  }, [isAuthenticated, router]);

  const handleSignIn = async (event: React.FormEvent) => {
    event.preventDefault();
    await signIn({ email, password, rememberMe });
  };

  return (
    <AuthCard>
      <form className="flex flex-col gap-6" onSubmit={handleSignIn}>
        <div className="relative">
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="email"
            className="w-full rounded-xl border-2 border-cyan-400/50 bg-[#1f2937] px-4 py-3 pl-12 text-white placeholder-gray-500 transition focus:border-cyan-400 focus:outline-none"
            required
          />
          <Mail
            size={20}
            className="absolute top-1/2 left-4 -translate-y-1/2 transform text-gray-500"
          />
        </div>

        <PasswordField value={password} onChange={setPassword} />

        <div className="flex items-center">
          <input
            id="rememberMe"
            type="checkbox"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
          />
          <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-400">
            Remember me
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-xl bg-cyan-400 py-3 font-bold text-slate-900 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="my-8 flex items-center gap-4">
        <div className="h-px flex-1 bg-gray-600" />
        <span className="text-sm text-gray-400">or</span>
        <div className="h-px flex-1 bg-gray-600" />
      </div>

      <GoogleSignInButton
        onClick={() => googleSignIn()}
        loading={googleLoading}
        label="Sign in with Google"
        loadingLabel="Signing in..."
      />

      {(error || googleError) && (
        <p className="mt-4 text-center text-sm text-red-500">{error || googleError}</p>
      )}

      <p className="mt-8 text-center text-sm text-gray-400">
        don&apos;t have an account?{" "}
        <Link href="/signup" className="font-semibold text-cyan-400 transition hover:text-cyan-300">
          signup
        </Link>
      </p>
    </AuthCard>
  );
}
