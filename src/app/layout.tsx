import type { Metadata, Viewport } from "next";
import "./globals.css";
import { RootLayoutShell } from "@/components/layouts/RootLayoutShell";

export const metadata: Metadata = {
  title: "NOCAP.AI - Better Caption, No Cap",
  description:
    "NOCAP.AI leverages advanced AI to analyze your code, identify vulnerabilities, and suggest improvements for enhanced security and performance.",
  icons: {
    icon: "/favicon-dark.webp",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <RootLayoutShell>{children}</RootLayoutShell>;
}
