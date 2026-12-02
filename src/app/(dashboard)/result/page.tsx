import type { Metadata } from "next";
import { ResultView } from "./_components/result-view";

export const metadata: Metadata = {
  title: "Analysis Result",
  description: "AI-generated engagement prediction, caption, songs, and topics.",
};

interface ResultPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ResultPage({ searchParams }: ResultPageProps) {
  const params = await searchParams;

  return <ResultView historyId={firstValue(params.historyId)} />;
}
