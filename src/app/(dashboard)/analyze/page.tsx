"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import ParticleCanvas from "@/components/ui/particlecanvas";
import { Upload } from "lucide-react";
import TopNavbar from "@/components/ui/topnavbar";
import { useImageAnalysis } from "@/hooks/useImageAnalysis";
import { useAuth } from "@/hooks/useAuth";

export default function AnalyzePage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const { isLoading } = useAuth();

  const {
    generateAnalysis,
    loadingState,
    uploadProgress,
    error,
    apiError,
    cooldownSeconds,
    isRateLimited,
  } = useImageAnalysis();

  // Check authentication on mount
  // useEffect(() => {
  //   // const session = Cookies.get('auth_token')
  //   const session = authClient.getSession();
  //   if (session) {
  //     setIsLoading(false);
  //   } else {
  //     router.replace("/login");
  //   }
  // }, [router]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleFile = (file: File) => {
    setSelectedFile(file);
    // Create a preview URL
    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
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

  const handleSelectFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.add("border-cyan-400");
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.remove("border-cyan-400");
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.remove("border-cyan-400");
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      handleFile(file);
    }
  };

  const handleAnalyzeClick = () => {
    if (selectedFile && !isRateLimited) {
      generateAnalysis(selectedFile).then(() => {
        // After analysis is successful, you might want to redirect
        // For now, we'll rely on the hook's state to show results
      });
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#06060A]">
      {/* particles */}
      <ParticleCanvas />

      {/* content */}
      <main className="relative z-20">
        <TopNavbar />

        {/* main content */}
        <div className="flex min-h-[calc(100vh-80px)] items-center justify-center px-8 py-20">
          <div className="w-full max-w-2xl text-center">
            <h1 className="mb-6 text-5xl font-bold text-white md:text-6xl">content analyze</h1>
            <p className="mb-12 text-base text-gray-400 md:text-lg">
              upload konten anda dengan meneken tombol di bawah ini dan AI kami akan menganalisisnya
            </p>

            {/* file upload area */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className="mb-6 cursor-pointer rounded-2xl border-2 border-dashed border-gray-600 p-12 transition-colors duration-300 hover:border-cyan-400"
              onClick={handleSelectFileClick}
            >
              {preview ? (
                <div className="flex flex-col items-center gap-4">
                  <Image
                    src={preview}
                    alt="preview"
                    className="max-h-48 rounded-lg object-cover"
                    width={300}
                    height={200}
                  />
                  <p className="text-sm text-gray-400">Click atau drag untuk ubah file</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <Upload size={48} className="text-cyan-400" />
                  <p className="text-lg text-gray-300">Drag file anda kesini</p>
                  <p className="text-sm text-gray-500">atau klik tombol di bawah</p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            {/* Action Button & Status */}
            <div className="flex min-h-20 flex-col items-center justify-center">
              {(loadingState === "idle" || loadingState === "error") && selectedFile && (
                <button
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
                    ></div>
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
                  {apiError?.hint && (
                    <p className="text-sm text-amber-300/80">{apiError.hint}</p>
                  )}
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
