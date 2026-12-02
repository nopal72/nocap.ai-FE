import type { NextConfig } from "next";

const DEFAULT_BACKEND_URL = "https://apinocapai.vercel.app";

const backendUrl = (
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BASE_URL ||
  DEFAULT_BACKEND_URL
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        // Legacy same-origin auth path. New clients call `/api/proxy/api/auth`.
        source: "/api/auth/:path*",
        destination: `${backendUrl}/api/auth/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/terms&condition",
        destination: "/terms-and-condition",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.amazonaws.com" },
      { protocol: "https", hostname: "**.cloudfront.net" },
      { protocol: "https", hostname: "**.vercel.app" },
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "http", hostname: "localhost" },
    ],
  },
};

export default nextConfig;
