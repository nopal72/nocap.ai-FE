"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import { useIsAuthenticated } from "@/features/auth/hooks/use-is-authenticated";
import { User, Menu, X, Zap, TrendingUp } from "lucide-react";
import { useState } from "react";
import ParticleCanvas from "@/components/ui/particle-canvas";
import Image from "next/image";
import Link from "next/link";

export function LandingView() {
  const isMobile = useIsMobile();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isAuthenticated = useIsAuthenticated();

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#06060A] font-sans">
      {/* navbar */}
      <nav className="w-full bg-[#06060A] px-8 py-4">
        <div className="flex w-full items-center justify-between">
          {/* Logo */}
          <div className="min-w-fit px-6 py-3 text-2xl font-bold text-white">
            <Image src="/images/logo-dark.webp" alt="NOCAP.AI Logo" width={120} height={32} />
          </div>

          {/* Menu Items - Desktop */}
          {!isMobile && (
            <div className="ml-8 flex flex-1 items-center justify-center gap-12">
              <a href="#home" className="text-white transition hover:text-cyan-400">
                HOME
              </a>
              <a href="#feature" className="text-white transition hover:text-cyan-400">
                FEATURE
              </a>
              <a href="#work" className="text-white transition hover:text-cyan-400">
                HOW IT WORK
              </a>
              <a href="#analyze" className="text-white transition hover:text-cyan-400">
                ANALYZE
              </a>
            </div>
          )}

          {/* Mobile Menu & Login */}
          <div className="flex items-center gap-4">
            {isMobile && (
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-white transition hover:text-cyan-400"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            )}

            {/* Login - Only show if not authenticated */}
            {!isAuthenticated && (
              <Link
                href="/login"
                className="flex cursor-pointer items-center gap-2 text-white transition hover:text-cyan-400"
              >
                <User size={24} />
                {!isMobile && <span>Login</span>}
              </Link>
            )}

            {/* Dashboard - Only show if authenticated */}
            {isAuthenticated && (
              <Link
                href="/analyze"
                className="flex cursor-pointer items-center gap-2 text-white transition hover:text-cyan-400"
              >
                <User size={24} />
                {!isMobile && <span>Dashboard</span>}
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMobile && isMenuOpen && (
          <div className="mt-4 flex flex-col gap-4 border-t border-gray-700 pt-4">
            <a
              href="#home"
              onClick={() => setIsMenuOpen(false)}
              className="text-white transition hover:text-cyan-400"
            >
              HOME
            </a>
            <a
              href="#feature"
              onClick={() => setIsMenuOpen(false)}
              className="text-white transition hover:text-cyan-400"
            >
              FEATURE
            </a>
            <a
              href="#work"
              onClick={() => setIsMenuOpen(false)}
              className="text-white transition hover:text-cyan-400"
            >
              HOW IT WORK
            </a>
            <a
              href="#analyze"
              onClick={() => setIsMenuOpen(false)}
              className="text-white transition hover:text-cyan-400"
            >
              ANALYZE
            </a>
            {!isAuthenticated && (
              <Link href="/login" className="text-white transition hover:text-cyan-400">
                Login
              </Link>
            )}
            {isAuthenticated && (
              <Link href="/analyze" className="text-white transition hover:text-cyan-400">
                Dashboard
              </Link>
            )}
          </div>
        )}
      </nav>

      <ParticleCanvas />

      <div className="relative z-10">
        {/* Hero Section */}
        <section
          id="home"
          className="relative flex min-h-[100vh] w-full items-center justify-center px-8 py-32 text-center md:min-h-[110vh]"
          style={{
            backgroundImage: "url('/images/hero-bg.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundAttachment: "fixed",
          }}
        >
          {/* particles canvas (below overlay and content) */}
          <ParticleCanvas />

          {/* overlay - above particles */}
          <div className="absolute inset-0 bg-black/55"></div>

          {/* content - above overlay */}
          <div className="relative z-20 max-w-4xl">
            <h1 className="mb-6 text-4xl leading-tight font-bold text-white md:text-6xl">
              See Beyond the Likes.
              <br />
              Decode Your Content with AI.
            </h1>
            <p className="mx-auto mb-8 max-w-3xl text-base text-gray-300 md:text-lg">
              Dapatkan analisis mendalam dari setiap piksel foto dan basis caption Anda. Teknologi
              AI kami memindahkan sentimen, memprediksi engagement, dan memberikan wawasan data yang
              tidak terbatas oleh mata biasa.
            </p>
            <Link
              href="/analyze"
              className="rounded-full bg-cyan-400 px-6 py-2 font-bold text-slate-900 transition hover:bg-cyan-300 md:px-8 md:py-3"
            >
              try it now
            </Link>
          </div>
        </section>

        {/* The Dual Core Engine */}
        <section id="feature" className="w-full bg-[#06060A] px-8 py-20">
          <h2 className="mb-16 text-center text-4xl font-bold text-white">The Dual Core Engine</h2>
          <p className="mx-auto mb-16 max-w-2xl text-center text-gray-400">
            Dapatkan analisis mendalam dari setiap piksel foto dan basis caption Anda. Teknologi AI
            kami memindahkan sentimen, memprediksi engagement, dan memberikan wawasan data yang
            tidak terbatas oleh mata biasa.
          </p>

          <div className="mx-auto grid max-w-4xl grid-cols-1 gap-12 md:grid-cols-2">
            {/* AI Copywriter */}
            <div className="text-center">
              <div className="mb-6 flex justify-center">
                <div className="rounded-full bg-gray-700 p-4">
                  <Zap size={32} className="text-white" />
                </div>
              </div>
              <h3 className="mb-4 text-2xl font-bold text-white">AI Copywriter</h3>
              <p className="text-gray-400">
                Caption instan berbasis psikologi. Dapatkan kombinasi kata, emoji, dan CTA yang
                terbukti memicu interaksi maksimal.
              </p>
            </div>

            {/* Predictive Analytics */}
            <div className="text-center">
              <div className="mb-6 flex justify-center">
                <div className="rounded-full bg-gray-700 p-4">
                  <TrendingUp size={32} className="text-white" />
                </div>
              </div>
              <h3 className="mb-4 text-2xl font-bold text-white">Predictive Analytics</h3>
              <p className="text-gray-400">
                Stop menebak. Prediksi Reach dan skor viralitas konten Anda sebelum posting
                menggunakan analisis pola visual presisi.
              </p>
            </div>
          </div>
        </section>

        {/* How It Work */}
        <section id="work" className="w-full bg-[#06060A] px-8 py-20">
          <h2 className="mb-16 text-center text-4xl font-bold text-white">How It Work</h2>

          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-12 md:grid-cols-2">
            <div>
              <div className="mb-12">
                <h3 className="mb-3 text-2xl font-bold text-white">1. Upload Media</h3>
                <p className="text-gray-400">
                  Tarik foto atau draft desain Anda ke dalam scan zone. Sistem mendukung format JPG
                  dan PNG
                </p>
              </div>

              <div className="mb-12">
                <h3 className="mb-3 text-2xl font-bold text-white">2. AI Analysis</h3>
                <p className="text-gray-400">
                  Algoritma membedah piksel, mendeteksi objek, dan menganalisis sentimen emosi dalam
                  hitungan detik.
                </p>
              </div>

              <div>
                <h3 className="mb-3 text-2xl font-bold text-white">3. Actionable Result</h3>
                <p className="text-gray-400">
                  Terima draf caption, rekomendasi hashtag, dan prediksi skor viralitas. Siap untuk
                  diposting.
                </p>
              </div>
            </div>

            {/* Screenshot Image */}
            <div className="flex items-center justify-center">
              <div className="relative h-96 w-full overflow-hidden rounded-lg">
                <Image
                  src="/images/screenshoot.png"
                  alt="Screenshot of the application feature"
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section id="analyze" className="w-full bg-[#06060A] px-8 py-20 text-center">
          <h2 className="mb-4 text-4xl font-bold text-white">
            Don&apos;t Just Post
            <br />
            Dominate the Algorithm
          </h2>
          <p className="mb-8 text-gray-400">
            Tingkatkan cara lama. Mulai gunakan kecerdasan buatan untuk strategi posting yang lebih
            baik
          </p>
          <Link
            href="/analyze"
            className="rounded-full bg-cyan-400 px-8 py-3 font-bold text-slate-900 transition hover:bg-cyan-300"
          >
            Start Analize
          </Link>
        </section>
      </div>

      {/* Footer */}
      <footer className="w-full border-t border-gray-800 bg-slate-950 px-8 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 grid grid-cols-1 gap-12 md:grid-cols-3">
            {/* Brand Section */}
            <div>
              <h3 className="mb-2 text-2xl font-bold text-white">NOCAP.AI</h3>
              <p className="mb-4 text-gray-400">see beyond the likes</p>
              <div className="mb-6 w-12 border-b-2 border-cyan-400"></div>
              <a href="#" className="inline-block text-white transition hover:text-cyan-400">
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v 3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
              </a>
            </div>

            {/* Navigation Section */}
            <div>
              <h4 className="mb-6 text-xl font-bold text-white">Navigation</h4>
              <ul className="space-y-3">
                <li>
                  <a href="#home" className="text-gray-400 transition hover:text-cyan-400">
                    HOME
                  </a>
                </li>
                <li>
                  <a href="#feature" className="text-gray-400 transition hover:text-cyan-400">
                    FEATURE
                  </a>
                </li>
                <li>
                  <a href="#work" className="text-gray-400 transition hover:text-cyan-400">
                    HOW IT WORK
                  </a>
                </li>
                <li>
                  <a href="#analyze" className="text-gray-400 transition hover:text-cyan-400">
                    ANALYSZE
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal & Help Section */}
            <div>
              <h4 className="mb-6 text-xl font-bold text-white">Legal & Help</h4>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/privacy-policy"
                    className="text-gray-400 transition hover:text-cyan-400"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms-and-condition"
                    className="text-gray-400 transition hover:text-cyan-400"
                  >
                    Terms & Condition
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-gray-800 pt-8">
            <p className="text-sm text-gray-500">© 2024 NOCAP. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
