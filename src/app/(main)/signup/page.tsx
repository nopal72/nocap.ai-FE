"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ParticleCanvas from "@/components/ui/particlecanvas";
import { Eye, EyeOff, Mail, Lock, User } from "lucide-react";
import { useGoogleSignIn } from "@/hooks/useGoogleSignIn";
import { useSignUp } from "@/hooks/useSignUp";
import { useIsAuthenticated } from "@/hooks/useIsAuthenticated";
import Image from "next/image";

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const { signIn: googleSignIn, loading: googleLoading, error: googleError } = useGoogleSignIn();
  const { signUp, loading, error } = useSignUp();
  const isAuthenticated = useIsAuthenticated();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/analyze");
    }
  }, [isAuthenticated, router]);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    await signUp({ name, email, password, rememberMe });
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#06060A]">
      {/* particles */}
      <ParticleCanvas />

      {/* content */}
      <main className="relative z-20 mx-6 w-full max-w-md">
        <div className="rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-[#1a2332] to-[#0f1419] p-12 shadow-2xl shadow-cyan-400/20">
          {/* Title */}
          <div className="mb-12 flex justify-center">
            <Link href="/">
              <Image src="/images/logo-dark.webp" alt="NOCAP.AI Logo" width={180} height={48} />
            </Link>
          </div>

          <form className="flex flex-col gap-6" onSubmit={handleSignUp}>
            {/* Name Input */}
            <div className="relative">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="name"
                className="w-full rounded-xl border-2 border-cyan-400/50 bg-[#1f2937] px-4 py-3 pl-12 text-white placeholder-gray-500 transition focus:border-cyan-400 focus:outline-none"
                required
              />
              <User
                size={20}
                className="absolute top-1/2 left-4 -translate-y-1/2 transform text-gray-500"
              />
            </div>

            {/* Email Input */}
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email"
                className="w-full rounded-xl border-2 border-cyan-400/50 bg-[#1f2937] px-4 py-3 pl-12 text-white placeholder-gray-500 transition focus:border-cyan-400 focus:outline-none"
                required
              />
              <Mail
                size={20}
                className="absolute top-1/2 left-4 -translate-y-1/2 transform text-gray-500"
              />
            </div>

            {/* Password Input */}
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="password"
                className="w-full rounded-xl border-2 border-cyan-400/50 bg-[#1f2937] px-4 py-3 pr-12 pl-12 text-white placeholder-gray-500 transition focus:border-cyan-400 focus:outline-none"
                required
              />
              <Lock
                size={20}
                className="absolute top-1/2 left-4 -translate-y-1/2 transform text-gray-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute top-1/2 right-4 -translate-y-1/2 transform text-gray-500 transition hover:text-cyan-400"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center">
              <input
                id="rememberMe"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
              />
              <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-400">
                Remember me
              </label>
            </div>

            {/* Sign Up Button */}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 rounded-xl bg-cyan-400 py-3 font-bold text-slate-900 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Signing up..." : "Sign up"}
            </button>
          </form>

          {/* Divider */}
          <div className="my-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-gray-600"></div>
            <span className="text-sm text-gray-400">or</span>
            <div className="h-px flex-1 bg-gray-600"></div>
          </div>

          {/* Google Button */}
          <button
            onClick={() => googleSignIn()}
            disabled={googleLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-gray-600 bg-transparent py-3 font-semibold text-white transition hover:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {googleLoading ? (
              "Signing up..."
            ) : (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  x="0px"
                  y="0px"
                  width="20"
                  height="20"
                  viewBox="0 0 48 48"
                >
                  <path
                    fill="#FFC107"
                    d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
                  ></path>
                  <path
                    fill="#FF3D00"
                    d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
                  ></path>
                  <path
                    fill="#4CAF50"
                    d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
                  ></path>
                  <path
                    fill="#1976D2"
                    d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
                  ></path>
                </svg>
                Sign up with Google
              </>
            )}
          </button>

          {/* Error Message */}
          {(error || googleError) && (
            <p className="mt-4 text-center text-sm text-red-500">{error || googleError}</p>
          )}

          {/* Login Link */}
          <p className="mt-8 text-center text-sm text-gray-400">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-cyan-400 transition hover:text-cyan-300"
            >
              login
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
