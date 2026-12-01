import type { ReactNode } from "react";
import { verifySession } from "@/lib/dal";

export async function DashboardLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  await verifySession();

  return <>{children}</>;
}
