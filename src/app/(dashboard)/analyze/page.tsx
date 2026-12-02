import type { Metadata } from "next";
import { AnalyzeView } from "./_components/analyze-view";

export const metadata: Metadata = {
  title: "Analyze Content",
  description: "Upload an image and let NOCAP.AI predict its engagement before you post.",
};

export default function AnalyzePage() {
  return <AnalyzeView />;
}
