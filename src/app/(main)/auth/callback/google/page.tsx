import type { Metadata } from "next";
import { GoogleCallbackView } from "./_components/google-callback-view";

export const metadata: Metadata = {
  title: "Signing In",
  robots: { index: false, follow: false },
};

interface AuthCallbackPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AuthCallbackPage({ searchParams }: AuthCallbackPageProps) {
  const params = await searchParams;

  return <GoogleCallbackView code={firstValue(params.code)} authError={firstValue(params.error)} />;
}
