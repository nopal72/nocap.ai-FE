import { Suspense } from "react";
import ParticleCanvas from "@/components/ui/particlecanvas";
import AuthCallbackContent from "./AuthCallbackContent";

export default function AuthCallbackPage() {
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
