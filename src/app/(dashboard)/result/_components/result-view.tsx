"use client";

import { Copy, Loader, Music, Shield, Tag } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import ParticleCanvas from "@/components/ui/particle-canvas";
import TopNavbar from "@/components/ui/top-navbar";
import type { AnalysisResult } from "@/features/generate/types/generate";
import { useHistoryDetail } from "@/features/history/hooks/use-history-detail";

interface ResultViewProps {
  historyId?: string;
}

export function ResultView({ historyId }: ResultViewProps) {
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [captionView, setCaptionView] = useState<"main" | "remixes">("main");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const isFromHistory = Boolean(historyId);
  const router = useRouter();
  const { item: historyDetail, status: historyStatus, fetchDetail } = useHistoryDetail();

  const convertedResult = useMemo<AnalysisResult | null>(() => {
    if (!historyDetail || !isFromHistory) {
      return null;
    }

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
    };
  }, [historyDetail, isFromHistory]);

  useEffect(() => {
    if (historyId) {
      void fetchDetail(historyId);
      return;
    }

    const storedResult = sessionStorage.getItem("analysisResult");
    if (storedResult) {
      try {
        // One-time read from a browser-only store; there is no SSR equivalent.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setResult(JSON.parse(storedResult) as AnalysisResult);
      } catch {
        router.replace("/analyze");
      }
    } else {
      router.replace("/analyze");
    }
  }, [historyId, fetchDetail, router]);

  const handleCopyCaption = (textToCopy: string) => {
    if (!textToCopy) return;

    void navigator.clipboard.writeText(textToCopy);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 2000);
  };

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

  if (isFromHistory && historyStatus === "error") {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#06060A]">
        <div className="text-center">
          <p className="mb-4 text-red-400">Failed to load history details</p>
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-black hover:bg-cyan-300"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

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
      <ParticleCanvas />

      <main className="relative z-20">
        <TopNavbar showBackButton={isFromHistory} backButtonLabel="← Back to History" />

        <div className="px-8 py-12">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
              <div className="flex flex-col gap-6">
                <div className="relative aspect-[4/3] max-h-[24rem] overflow-hidden rounded-2xl border-2 border-cyan-400 bg-black shadow-lg shadow-cyan-400/30">
                  {displayResult.imageUrl ? (
                    <Image
                      src={displayResult.imageUrl}
                      alt="Analyzed content"
                      className="object-contain"
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gray-800">
                      <p className="text-lg text-gray-500">No Image Preview</p>
                    </div>
                  )}
                </div>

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

              <div className="flex flex-col gap-6">
                <div className="rounded-xl border border-cyan-400/50 p-8">
                  <h3 className="mb-6 text-sm font-semibold text-gray-400">DIAGNOSIS</h3>

                  <div className="mb-8 flex justify-center">
                    <div className="relative h-40 w-40">
                      <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="45"
                          fill="none"
                          stroke="#374151"
                          strokeWidth="3"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="45"
                          fill="none"
                          stroke="#00D9FF"
                          strokeWidth="3"
                          strokeDasharray={`${45 * 2 * Math.PI * (viralPotential / 100)} ${
                            45 * 2 * Math.PI
                          }`}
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

                <div className="rounded-xl border border-cyan-400/50 p-6">
                  <div className="mb-6 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-400">CAPTION ARCHITECT</h3>
                    <div className="flex gap-2">
                      <button
                        type="button"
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
                        type="button"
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
                        type="button"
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
                            type="button"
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
                          />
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
