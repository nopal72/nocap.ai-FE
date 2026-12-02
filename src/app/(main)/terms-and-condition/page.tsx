import type { Metadata } from "next";
import { TermsAndConditionContent } from "./_components/terms-and-condition-content";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms and conditions that govern the use of NOCAP.AI.",
};

export default function TermsAndConditionPage() {
  return <TermsAndConditionContent />;
}
