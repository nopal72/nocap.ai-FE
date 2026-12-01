import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#06060A] px-6 font-sans text-gray-300">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0D0E14] p-8 text-center shadow-xl">
        <p className="mb-2 text-sm font-semibold tracking-widest text-cyan-400 uppercase">
          404 Error
        </p>
        <h1 className="mb-3 text-3xl font-bold text-white">Page not found</h1>
        <p className="mb-6 text-sm leading-relaxed text-gray-400">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-cyan-400"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
