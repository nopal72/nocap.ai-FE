"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";
import { hasAuthToken } from "@/lib/auth-token";
import { formatApiErrorMessage, parseApiError, type ParsedApiError } from "@/lib/api-error";
import {
  generateFromImage,
  getPresignUrl,
  uploadFileToPresignedUrl,
} from "../api/generate.api";
import type {
  AnalysisResult,
  GenerateAnalysisOptions,
  LoadingState,
} from "../types/generate.types";

/**
 * Custom hook to handle the entire image upload and analysis workflow.
 *
 * @returns An object containing:
 *  - `generateAnalysis`: The function to start the process with a file.
 *  - `loadingState`: The current stage of the process.
 *  - `uploadProgress`: The upload progress percentage (0-100).
 *  - `analysisResult`: The final analysis data.
 *  - `error`: Any error message that occurred.
 */
export const useImageAnalysis = () => {
  const [loadingState, setLoadingState] = useState<LoadingState>("idle");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<ParsedApiError | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const router = useRouter();

  const isCoolingDown = cooldownSeconds > 0;

  useEffect(() => {
    if (!isCoolingDown) return;

    const intervalId = setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isCoolingDown]);

  const generateAnalysis = useCallback(
    async (file: File, options?: GenerateAnalysisOptions) => {
      if (cooldownSeconds > 0) {
        return;
      }

      setLoadingState("presigning");
      setError(null);
      setApiError(null);
      setUploadProgress(0);
      setAnalysisResult(null);

      if (!hasAuthToken()) {
        setError("Authentication token not found. Please sign in again.");
        setLoadingState("error");
        return;
      }

      try {
        const MAX_SIZE_MB = 2;
        let processedFile = file;

        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
          processedFile = await imageCompression(file, {
            maxSizeMB: MAX_SIZE_MB,
            maxWidthOrHeight: 1920,
            useWebWorker: true,
            onProgress: () => {},
          });
        }

        const { uploadUrl, fileKey, accessUrl } = await getPresignUrl(
          processedFile.name,
          processedFile.type
        );

        setLoadingState("uploading");
        await uploadFileToPresignedUrl(uploadUrl, processedFile, setUploadProgress);

        setLoadingState("analyzing");
        const result = await generateFromImage(fileKey, options);
        setAnalysisResult(result);

        const resolvedAccessUrl = accessUrl ?? result.imageUrl ?? null;
        sessionStorage.setItem(
          "analysisResult",
          JSON.stringify({ ...result, accessUrl: resolvedAccessUrl })
        );

        setLoadingState("success");
        router.push("/result");
      } catch (e: unknown) {
        const parsed = parseApiError(e);
        setApiError(parsed);
        setError(formatApiErrorMessage(parsed));
        if (parsed.isRateLimited) {
          setCooldownSeconds(parsed.retryAfterSeconds ?? 60);
        }
        setLoadingState("error");
      }
    },
    [router, cooldownSeconds]
  );

  return {
    generateAnalysis,
    loadingState,
    uploadProgress,
    analysisResult,
    error,
    apiError,
    cooldownSeconds,
    isRateLimited: isCoolingDown,
  };
};
