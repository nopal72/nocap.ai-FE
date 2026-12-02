"use client";

import { useState } from "react";
import ParticleCanvas from "@/components/ui/particle-canvas";
import TopNavbar from "@/components/ui/top-navbar";
import { UploadDropzone } from "@/features/generate/components/upload-dropzone";
import { useImageAnalysis } from "@/features/generate/hooks/use-image-analysis";

export function AnalyzeView() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const {
    generateAnalysis,
    loadingState,
    uploadProgress,
    error,
    apiError,
    cooldownSeconds,
    isRateLimited,
  } = useImageAnalysis();

  const handleFile = (file: File) => {
    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeClick = () => {
    if (selectedFile && !isRateLimited) {
      void generateAnalysis(selectedFile);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#06060A]">
      <ParticleCanvas />

      <main className="relative z-20">
        <TopNavbar />

        <div className="flex min-h-[calc(100vh-80px)] items-center justify-center px-8 py-20">
          <div className="w-full max-w-2xl text-center">
            <h1 className="mb-6 text-5xl font-bold text-white md:text-6xl">content analyze</h1>
            <p className="mb-12 text-base text-gray-400 md:text-lg">
              upload konten anda dengan meneken tombol di bawah ini dan AI kami akan menganalisisnya
            </p>

            <UploadDropzone preview={preview} onFileSelect={handleFile} />

            <div className="flex min-h-20 flex-col items-center justify-center">
              {(loadingState === "idle" || loadingState === "error") && selectedFile && (
                <button
                  type="button"
                  onClick={handleAnalyzeClick}
                  disabled={isRateLimited}
                  className="mb-4 rounded-full bg-cyan-400 px-8 py-3 font-bold text-slate-900 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-gray-600 disabled:text-gray-300"
                >
                  {isRateLimited ? `Wait ${cooldownSeconds}s...` : "Analyze Now"}
                </button>
              )}

              {loadingState === "presigning" && (
                <p className="text-cyan-400">Preparing upload...</p>
              )}

              {loadingState === "uploading" && (
                <div className="w-full max-w-sm">
                  <p className="mb-2 text-white">Uploading: {uploadProgress}%</p>
                  <div className="h-2.5 w-full rounded-full bg-gray-700">
                    <div
                      className="h-2.5 rounded-full bg-cyan-400 transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {loadingState === "analyzing" && (
                <p className="text-cyan-400">Analyzing image, please wait...</p>
              )}

              {loadingState === "success" && (
                <p className="text-green-400">Analysis complete! Redirecting...</p>
              )}

              {isRateLimited ? (
                <div className="space-y-1 text-amber-400">
                  <p>
                    Too many requests. Please wait{" "}
                    <span className="font-semibold">{cooldownSeconds}s</span> before trying again.
                  </p>
                  {apiError?.hint && <p className="text-sm text-amber-300/80">{apiError.hint}</p>}
                </div>
              ) : (
                error && <p className="text-red-500">{error}</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
