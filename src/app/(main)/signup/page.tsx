import type { Metadata } from "next";
import { SignupView } from "./_components/signup-view";

export const metadata: Metadata = {
  title: "Sign Up",
};

export default function SignupPage() {
  return <SignupView />;
}
