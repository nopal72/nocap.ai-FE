import axios from "axios";
import { apiClient } from "@/lib/api-client";
import type {
  AnalysisResult,
  GenerateAnalysisOptions,
  PresignUrlResponse,
} from "../types/generate.types";

/**
 * Requests a pre-signed upload URL and file key from the backend.
 */
export async function getPresignUrl(
  fileName: string,
  contentType: string
): Promise<PresignUrlResponse> {
  const response = await apiClient.post<PresignUrlResponse>("/image/get-presign-url", {
    fileName,
    contentType,
  });
  return response.data;
}

/**
 * Uploads a file directly to object storage using a pre-signed URL.
 */
export async function uploadFileToPresignedUrl(
  uploadUrl: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<void> {
  await axios.put(uploadUrl, file, {
    headers: { "Content-Type": file.type },
    onUploadProgress: (progressEvent) => {
      if (!onProgress) return;
      const percentCompleted = Math.round(
        (progressEvent.loaded * 100) / (progressEvent.total || file.size)
      );
      onProgress(percentCompleted);
    },
  });
}

/**
 * Triggers image analysis generation for an uploaded file key.
 */
export async function generateFromImage(
  fileKey: string,
  options?: GenerateAnalysisOptions
): Promise<AnalysisResult> {
  const now = new Date();
  const response = await apiClient.post<AnalysisResult>(
    "/generate/from-image",
    {
      fileKey,
      follower: options?.follower ?? 0,
      hour: options?.hour ?? now.getHours(),
      day: options?.day ?? now.getDay(),
      caption_len: options?.caption_len ?? 0,
      hastag_count: options?.hastag_count ?? 0,
      tasks: ["curation", "caption", "songs", "topics", "engagement"],
      language: "id",
      limits: { maxSongs: 5, maxTopics: 8 },
    },
    {
      timeout: 120000,
    }
  );

  return response.data;
}
