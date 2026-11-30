"use client";

import React, { useState, useEffect, Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import ParticleCanvas from "@/components/ui/particlecanvas";
import { Copy, Shield, Music, Tag, Loader } from "lucide-react";
import TopNavbar from "@/components/ui/topnavbar";
import { useHistoryDetail } from "@/hooks/useHistoryDetail";
import { useAuth } from "@/hooks/useAuth";

// Define the structure for the analysis result
interface AnalysisResult {
  imageUrl?: string;
  curation: {
    isAppropriate: boolean;
    labels: string[];
    risk: string;
    notes?: string;
  };
  caption: { text: string; alternatives: string[] };
  songs: { title: string; artist: string; reason: string }[];
  topics: { topic: string; confidence: number }[];
  engagement: {
    estimatedScore: number;
    drivers: string[];
    suggestions: string[];
  };
  meta?: { language: string; generatedAt: string };
}

export default function ResultPage() {
  return (
    // Suspense boundary diperlukan karena ResultContent menggunakan useSearchParams()
    <Suspense fallback={<LoadingScreen />}>
      <ResultContent />
    </Suspense>
  );
}

function LoadingScreen() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#06060A]">
      <Loader className="animate-spin text-cyan-400" size={32} />
    </div>
  );
}

function ResultContent() {
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [captionView, setCaptionView] = useState<"main" | "remixes">("main");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isFromHistory, setIsFromHistory] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const historyId = searchParams.get("historyId");
  const { item: historyDetail, status: historyStatus, fetchDetail } = useHistoryDetail();
  const { isLoading } = useAuth();

  // Convert history detail to result format (computed during render)
  const convertedResult = useMemo(() => {
    if (historyDetail && isFromHistory) {
      return {
        imageUrl: historyDetail.imageUrl,
        curation: {
          isAppropriate: historyDetail.curation.isAppropriate,
          labels: historyDetail.curation.labels,
          risk: historyDetail.curation.risk,
          notes: historyDetail.curation.notes,
        },
        caption: historyDetail.caption,
        songs: historyDetail.songs,
        topics: historyDetail.topics,
        engagement: historyDetail.engagement,
        meta: historyDetail.meta,
      } satisfies AnalysisResult;
    }
    return null;
  }, [historyDetail, isFromHistory]);

  // Effect to handle data loading
  useEffect(() => {
    const loadData = async () => {
      if (historyId) {
        // Load from history
        setIsFromHistory(true);
        fetchDetail(historyId);
      } else {
        // Load from sessionStorage (from analyze flow)
        const storedResult = sessionStorage.getItem("analysisResult");
        if (storedResult) {
          setResult(JSON.parse(storedResult));
          setIsFromHistory(false);
        } else {
          // If no data, redirect back to the analyze page
          router.replace("/analyze");
        }
      }
    };
    loadData();
  }, [historyId, fetchDetail, router]);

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

  const handleCopyCaption = (textToCopy: string) => {
    if (textToCopy) {
      navigator.clipboard.writeText(textToCopy);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2000);
    }
  };

  // Loading state for history
  if (isFromHistory && historyStatus === "loading") {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#06060A]">
        <div className="flex flex-col items-center gap-3">
          <Loader className="animate-spin text-cyan-400" size={32} />
          <p className="text-cyan-400">Loading history details...</p>
        </div>
      </div>
    );
  }

  // Error state for history
  if (isFromHistory && historyStatus === "error") {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#06060A]">
        <div className="text-center">
          <p className="mb-4 text-red-400">Failed to load history details</p>
          <button
            onClick={() => router.back()}
            className="rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-black hover:bg-cyan-300"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Use convertedResult from history if available, otherwise use result from sessionStorage
  const displayResult = convertedResult ?? result;

  if (!displayResult) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#06060A]">
        <p className="text-cyan-400">Loading results...</p>
      </div>
    );
  }

  const viralPotential = Math.round(displayResult.engagement.estimatedScore * 100);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#06060A]">
      {/* particles */}
      <ParticleCanvas />

      {/* content */}
      <main className="relative z-20">
        <TopNavbar showBackButton={isFromHistory} backButtonLabel="← Back to History" />

        {/* main content */}
        <div className="px-8 py-12">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
              {/* Left Section - Image & Tags */}
              <div className="flex flex-col gap-6">
                {/* Image Preview */}
                <div className="overflow-hidden rounded-2xl border-2 border-cyan-400 bg-black shadow-lg shadow-cyan-400/30">
                  {displayResult.imageUrl ? (
                    <Image
                      src={displayResult.imageUrl}
                      alt="Analyzed content"
                      className="h-auto max-h-[24rem] w-full object-contain"
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  ) : (
                    <div className="flex h-64 items-center justify-center bg-gray-800 md:h-80">
                      <p className="text-lg text-gray-500">No Image Preview</p>
                    </div>
                  )}
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-3">
                  {displayResult.curation.labels.map((label) => (
                    <span
                      key={label}
                      className="rounded-lg bg-gray-700 px-4 py-2 text-sm font-semibold text-gray-300 uppercase"
                    >
                      {label}
                    </span>
                  ))}
                </div>

                {/* System Secure */}
                <div className="flex items-center gap-4 rounded-xl border border-cyan-400/50 p-6">
                  <Shield size={32} className="text-green-400" />
                  <div>
                    <p className="text-sm text-gray-400">OVERALL SCORE:</p>
                    <p className="text-lg font-bold text-green-400 capitalize">
                      {displayResult.curation.isAppropriate ? "Approve" : "Not Approve"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Section - Analysis */}
              <div className="flex flex-col gap-6">
                {/* Diagnosis */}
                <div className="rounded-xl border border-cyan-400/50 p-8">
                  <h3 className="mb-6 text-sm font-semibold text-gray-400">DIAGNOSIS</h3>

                  {/* Circular Progress */}
                  <div className="mb-8 flex justify-center">
                    <div className="relative h-40 w-40">
                      <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
                        {/* background circle */}
                        <circle
                          cx="50"
                          cy="50"
                          r="45"
                          fill="none"
                          stroke="#374151"
                          strokeWidth="3"
                        />
                        {/* progress circle */}
                        <circle
                          cx="50"
                          cy="50"
                          r="45"
                          fill="none"
                          stroke="#00D9FF"
                          strokeWidth="3"
                          strokeDasharray={`${
                            45 * 2 * Math.PI * (viralPotential / 100)
                          } ${45 * 2 * Math.PI}`}
                          strokeLinecap="round"
                          filter="drop-shadow(0 0 8px #00D9FF)"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <p className="text-4xl font-bold text-white">{viralPotential}%</p>
                        <p className="mt-1 text-center text-xs text-gray-400">VIRAL POTENTIAL</p>
                      </div>
                    </div>
                  </div>

                  {/* Tips */}
                  <div className="space-y-3">
                    {displayResult.engagement.suggestions.map((tip, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <span className="text-xl text-yellow-400">⚠</span>
                        <div>
                          <p className="text-sm text-gray-300">
                            <span className="font-semibold">Tip:</span> {tip}
                          </p>
                        </div>
                      </div>
                    ))}
                    {displayResult.engagement.drivers.map((driver, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <span className="text-xl text-green-400">✓</span>
                        <div>
                          <p className="text-sm text-gray-300">
                            <span className="font-semibold text-green-400">Driver:</span> {driver}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Caption Architect */}
                <div className="rounded-xl border border-cyan-400/50 p-6">
                  <div className="mb-6 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-400">CAPTION ARCHITECT</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setCaptionView("main")}
                        className={`rounded border px-3 py-1 text-xs font-semibold transition-colors ${
                          captionView === "main"
                            ? "border-cyan-400 text-cyan-400"
                            : "border-gray-600 text-gray-400 hover:bg-gray-700"
                        }`}
                      >
                        MAIN PICK
                      </button>
                      <button
                        onClick={() => setCaptionView("remixes")}
                        className={`rounded border px-3 py-1 text-xs font-semibold transition-colors ${
                          captionView === "remixes"
                            ? "border-cyan-400 text-cyan-400"
                            : "border-gray-600 text-gray-400 hover:bg-gray-700"
                        }`}
                      >
                        ALTERNATIVE
                      </button>
                    </div>
                  </div>

                  {captionView === "main" ? (
                    <>
                      <p className="mb-6 text-base leading-relaxed text-gray-300">
                        {displayResult.caption.text}
                      </p>
                      <button
                        onClick={() => handleCopyCaption(displayResult.caption.text)}
                        className={`w-full rounded-lg py-2 font-bold transition ${
                          copiedCaption
                            ? "bg-green-400 text-green-900"
                            : "bg-cyan-400 text-slate-900 hover:bg-cyan-300"
                        }`}
                      >
                        {copiedCaption ? "✓ COPIED" : "COPY TEXT"}
                      </button>
                    </>
                  ) : (
                    <div className="space-y-4">
                      {displayResult.caption.alternatives.map((alt, index) => (
                        <div
                          key={index}
                          className="flex items-start justify-between gap-4 rounded-lg bg-gray-800/50 p-4"
                        >
                          <p className="flex-1 text-sm leading-relaxed text-gray-300">{alt}</p>
                          <button
                            onClick={() => handleCopyCaption(alt)}
                            title="Copy alternative caption"
                          >
                            <Copy className="h-4 w-4 text-gray-400 hover:text-cyan-400" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Sonic Vibe */}
                <div className="rounded-xl border border-cyan-400/50 p-6">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-400">
                    <Music size={16} /> SONIC VIBE
                  </h3>
                  <div className="space-y-3">
                    {displayResult.songs.map((song) => (
                      <div key={song.title} className="flex items-center gap-3">
                        <Music size={16} className="text-cyan-400" />
                        <div className="flex-1">
                          <p className="text-sm text-gray-300">
                            <span className="font-semibold">{song.title}</span> - {song.artist} (
                            {song.reason})
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Topic DNA */}
                <div className="rounded-xl border border-cyan-400/50 p-6">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-400">
                    <Tag size={16} /> TOPIC DNA
                  </h3>
                  <div className="space-y-4">
                    {displayResult.topics.map((topic) => (
                      <div key={topic.topic}>
                        <div className="mb-2 flex justify-between">
                          <p className="text-sm text-gray-300">{topic.topic}</p>
                          <p className="text-sm font-semibold text-cyan-400">
                            {Math.round(topic.confidence * 100)}%
                          </p>
                        </div>
                        <div className="h-2 w-full rounded-full bg-gray-700">
                          <div
                            className="h-2 rounded-full bg-cyan-400"
                            style={{ width: `${topic.confidence * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
