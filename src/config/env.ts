export const env = {
  BACKEND_URL:
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    "https://apinocapai.vercel.app",
  NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL ?? "",
  NEXT_PUBLIC_BETTER_AUTH_URL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? "",
  NEXT_PUBLIC_API_MOCKING: process.env.NEXT_PUBLIC_API_MOCKING ?? "",
  NODE_ENV: process.env.NODE_ENV ?? "development",
} as const;
