const DEFAULT_BACKEND_URL = "https://apinocapai.vercel.app";
const isServer = typeof window === "undefined";

function normalizeUrl(value: string | undefined, fallback: string): string {
  const candidate = value?.trim();
  const resolved = candidate && candidate.length > 0 ? candidate : fallback;
  return resolved.replace(/\/+$/, "");
}

/**
 * `BACKEND_URL` is server-only. `PUBLIC_BACKEND_URL` is exposed to the browser
 * because MSW handlers need the same backend origin when mocking is enabled.
 */
const backendUrl = normalizeUrl(
  isServer ? (process.env.BACKEND_URL ?? process.env.NEXT_PUBLIC_BASE_URL) : undefined,
  DEFAULT_BACKEND_URL
);

export const env = {
  BACKEND_URL: backendUrl,
  PUBLIC_BACKEND_URL: normalizeUrl(process.env.NEXT_PUBLIC_BASE_URL, backendUrl),
  ENABLE_API_MOCKING: process.env.NEXT_PUBLIC_API_MOCKING === "true",
} as const;
