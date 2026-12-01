export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#06060A] font-sans text-gray-300"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-400/20 border-t-cyan-400" />
      <p className="text-sm tracking-wide text-gray-400">Loading...</p>
    </div>
  );
}
