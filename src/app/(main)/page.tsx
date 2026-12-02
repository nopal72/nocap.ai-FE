import type { Metadata } from "next";
import { LandingView } from "./_components/landing-view";

export const metadata: Metadata = {
  title: "NOCAP.AI - Better Caption, No Cap",
  description:
    "Analyze your social media content with AI: engagement prediction, content curation, captions, songs, and topics.",
};

export default function HomePage() {
  return <LandingView />;
}
