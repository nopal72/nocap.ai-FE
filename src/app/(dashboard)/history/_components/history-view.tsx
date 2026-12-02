"use client";

import { Loader, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import ParticleCanvas from "@/components/ui/particle-canvas";
import TopNavbar from "@/components/ui/top-navbar";
import { HistoryCard } from "@/features/history/components/history-card";
import { useHistory } from "@/features/history/hooks/use-history";
import type { HistoryItem } from "@/features/history/types/history";

interface DisplayHistoryItem extends HistoryItem {
  highlighted: boolean;
}

export function HistoryView() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("Newest");
  const { items, status, error, pageInfo, fetchNextPage, loadFirstPage } = useHistory({
    limit: 20,
  });

  const displayItems = useMemo<DisplayHistoryItem[]>(() => {
    let processed = [...items];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      processed = processed.filter(
        (item) =>
          item.id.toLowerCase().includes(query) || item.fileKey.toLowerCase().includes(query)
      );
    }

    if (sortBy === "Newest") {
      processed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === "Oldest") {
      processed.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    }

    return processed.map((item, index) => ({ ...item, highlighted: index === 0 }));
  }, [items, searchQuery, sortBy]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#06060A]">
      <ParticleCanvas />

      <main className="relative z-20">
        <TopNavbar />

        <div className="px-8 py-12">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h1 className="text-3xl font-bold text-white">Scan History</h1>
              <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
                <div className="relative flex-1 sm:flex-none">
                  <Search
                    className="absolute top-1/2 left-3 -translate-y-1/2 transform text-gray-400"
                    size={18}
                  />
                  <input
                    type="text"
                    placeholder="Search by ID or filename..."
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    className="w-full rounded-lg border border-gray-700 bg-gray-800 py-2 pr-4 pl-10 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none sm:w-64"
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="Newest">Newest First</option>
                  <option value="Oldest">Oldest First</option>
                </select>
              </div>
            </div>

            {status === "loading" && items.length === 0 && (
              <div className="flex items-center justify-center py-12">
                <Loader className="animate-spin text-cyan-400" size={32} />
                <span className="ml-3 text-gray-400">Loading history...</span>
              </div>
            )}

            {status === "error" && (
              <div className="mb-6 flex flex-col gap-3 rounded-lg border border-red-500 bg-red-900/20 p-4 text-red-400 sm:flex-row sm:items-center sm:justify-between">
                <span>{error || "Failed to load history"}</span>
                <button
                  type="button"
                  onClick={loadFirstPage}
                  className="rounded-lg bg-red-400 px-4 py-2 text-sm font-semibold text-black transition hover:bg-red-300"
                >
                  Try again
                </button>
              </div>
            )}

            {status === "success" && displayItems.length === 0 && (
              <div className="py-12 text-center">
                <p className="text-lg text-gray-400">
                  No scan history yet. Start by analyzing an image!
                </p>
              </div>
            )}

            {displayItems.length > 0 && (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                  {displayItems.map((item) => (
                    <HistoryCard
                      key={item.id}
                      item={item}
                      highlighted={item.highlighted}
                      onSelect={(id) => router.push(`/result?historyId=${id}`)}
                    />
                  ))}
                </div>

                {pageInfo.hasNextPage && (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={fetchNextPage}
                      disabled={status === "loading"}
                      className="rounded-lg bg-cyan-400 px-6 py-3 font-semibold text-black transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {status === "loading" ? (
                        <span className="flex items-center gap-2">
                          <Loader size={18} className="animate-spin" />
                          Loading...
                        </span>
                      ) : (
                        "Load More"
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
