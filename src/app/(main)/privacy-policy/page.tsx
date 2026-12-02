import type { Metadata } from "next";
import { PrivacyPolicyContent } from "./_components/privacy-policy-content";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How NOCAP.AI collects, uses, and protects your data.",
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyContent />;
}
