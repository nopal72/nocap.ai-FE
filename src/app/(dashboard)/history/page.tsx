"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import ParticleCanvas from "@/components/ui/particlecanvas";
import { Search, Loader } from "lucide-react";
import TopNavbar from "@/components/ui/topnavbar";
import { useHistory, type HistoryItem } from "@/hooks/use-history";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";

interface DisplayHistoryItem extends HistoryItem {
  highlighted?: boolean;
}

export default function HistoryPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("Newest");
  const { items, status, error, pageInfo, fetchNextPage } = useHistory({
    limit: 20,
  });
  const { isLoading } = useAuth();

  // Check authentication and initialize data

  // Update display items based on search and sort (computed during render)
  const displayItems = useMemo<DisplayHistoryItem[]>(() => {
    let processed = [...items];

    // Apply search filter
    if (searchQuery) {
      processed = processed.filter(
        (item) =>
          item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.fileKey.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply sorting
    if (sortBy === "Newest") {
      processed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === "Oldest") {
      processed.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    }

    // Highlight the first item
    processed = processed.map((item, idx) => ({
      ...item,
      highlighted: idx === 0,
    }));

    return processed;
  }, [items, searchQuery, sortBy]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
  };

  const getScoreColorClass = (score: number): string => {
    if (score >= 80) {
      return "text-cyan-400"; // Full class name
    }
    if (score >= 60) {
      return "text-orange-400"; // Full class name
    }
    if (score >= 40) {
      return "text-yellow-400"; // Full class name
    }
    return "text-red-400"; // Full class name
  };

  if (isLoading) {
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#06060A]">
        <ParticleCanvas />
        <div className="relative z-20">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-cyan-400"></div>
            <p className="mt-4 text-white">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#06060A]">
      {/* particles */}
      <ParticleCanvas />

      {/* content */}
      <main className="relative z-20">
        <TopNavbar />

        {/* main content */}
        <div className="px-8 py-12">
          <div className="mx-auto max-w-7xl">
            {/* Header with search and sort */}
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h1 className="text-3xl font-bold text-white">Scan History</h1>
              <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
                {/* Search */}
                <div className="relative flex-1 sm:flex-none">
                  <Search
                    className="absolute top-1/2 left-3 -translate-y-1/2 transform text-gray-400"
                    size={18}
                  />
                  <input
                    type="text"
                    placeholder="Search by ID or filename..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-lg border border-gray-700 bg-gray-800 py-2 pr-4 pl-10 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none sm:w-64"
                  />
                </div>
                {/* Sort */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="Newest">Newest First</option>
                  <option value="Oldest">Oldest First</option>
                </select>
              </div>
            </div>

            {/* Loading state */}
            {status === "loading" && items.length === 0 && (
              <div className="flex items-center justify-center py-12">
                <Loader className="animate-spin text-cyan-400" size={32} />
                <span className="ml-3 text-gray-400">Loading history...</span>
              </div>
            )}

            {/* Error state */}
            {status === "error" && (
              <div className="mb-6 rounded-lg border border-red-500 bg-red-900/20 p-4 text-red-400">
                {error || "Failed to load history"}
              </div>
            )}

            {/* Empty state */}
            {status === "success" && displayItems.length === 0 && (
              <div className="py-12 text-center">
                <p className="text-lg text-gray-400">
                  No scan history yet. Start by analyzing an image!
                </p>
              </div>
            )}

            {/* History Grid */}
            {displayItems.length > 0 && (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                  {displayItems.map((item) => {
                    const score =
                      item.engagement !== null ? item.engagement.estimatedScore * 100 : null;
                    return (
                      <div
                        key={item.id}
                        onClick={() => router.push(`/result?historyId=${item.id}`)}
                        className={`group cursor-pointer transition-all ${
                          item.highlighted ? "lg:col-span-1 lg:row-span-2" : ""
                        }`}
                      >
                        <div
                          className={`relative overflow-hidden rounded-xl ${
                            item.highlighted
                              ? "border-2 border-cyan-400 shadow-lg shadow-cyan-400/50"
                              : "border-2 border-gray-700 hover:border-cyan-400"
                          } h-60 transition-all ${item.highlighted ? "lg:h-96" : ""}`}
                        >
                          {/* Image */}
                          <Image
                            src={item.imageUrl}
                            alt={item.fileKey}
                            className="h-full w-full object-cover"
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                          />

                          {/* Score Circle */}
                          <div className="absolute top-4 right-4">
                            <div className="relative h-20 w-20">
                              <svg
                                className="h-full w-full -rotate-90 transform"
                                viewBox="0 0 100 100"
                              >
                                <circle
                                  cx="50"
                                  cy="50"
                                  r="45"
                                  fill="none"
                                  stroke="#1f2937"
                                  strokeWidth="2"
                                />
                                {score !== null && (
                                  <circle
                                    cx="50"
                                    cy="50"
                                    r="45"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeDasharray={`${
                                      45 * 2 * Math.PI * (score / 100)
                                    } ${45 * 2 * Math.PI}`}
                                    strokeLinecap="round"
                                    className={getScoreColorClass(score)}
                                  />
                                )}
                              </svg>
                              <div className="absolute inset-0 flex items-center justify-center">
                                {score !== null ? (
                                  <span className="text-lg font-bold text-white">
                                    {Math.round(score)}%
                                  </span>
                                ) : (
                                  <span className="text-xs font-semibold text-gray-400">N/A</span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* File info */}
                          <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black to-transparent p-4">
                            <p className="mb-1 truncate font-mono text-xs text-white">{item.id}</p>
                            <p className="truncate text-xs text-gray-300">
                              {item.fileKey.split("/").pop()}
                            </p>
                            <p className="mt-2 text-xs text-gray-400">
                              Scanned: {formatDate(item.createdAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Load More Button */}
                {pageInfo.hasNextPage && (
                  <div className="mt-8 flex justify-center">
                    <button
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
