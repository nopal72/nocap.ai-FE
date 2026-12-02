import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import ParticleCanvas from "@/components/ui/particle-canvas";

export function AuthCard({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#06060A]">
      <ParticleCanvas />

      <main className="relative z-20 mx-6 w-full max-w-md">
        <div className="rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-[#1a2332] to-[#0f1419] p-12 shadow-2xl shadow-cyan-400/20">
          <div className="mb-12 flex justify-center">
            <Link href="/">
              <Image src="/images/logo-dark.webp" alt="NOCAP.AI Logo" width={180} height={48} />
            </Link>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
