import type { Metadata } from "next";
import { HistoryView } from "./_components/history-view";

export const metadata: Metadata = {
  title: "Scan History",
  description: "Review your previous NOCAP.AI content analyses.",
};

export default function HistoryPage() {
  return <HistoryView />;
}
