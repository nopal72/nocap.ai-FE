/**
 * Analysis result based on the backend GenerateResponseSchema.
 */
export interface AnalysisResult {
  imageUrl?: string;
  accessUrl?: string | null;
  curation: {
    isAppropriate: boolean;
    labels: string[];
    risk: string;
    notes: string;
  };
  caption: { text: string; alternatives: string[] };
  songs: { title: string; artist: string; reason: string }[];
  topics: { topic: string; confidence: number }[];
  engagement: {
    estimatedScore: number;
    drivers: string[];
    suggestions: string[];
  };
  meta: { language: string; generatedAt: string };
}

export interface GenerateAnalysisOptions {
  follower?: number;
  hour?: number;
  day?: number;
  caption_len?: number;
  hastag_count?: number;
}

export type LoadingState =
  | "idle"
  | "presigning"
  | "uploading"
  | "analyzing"
  | "success"
  | "error";

export interface PresignUrlResponse {
  uploadUrl: string;
  fileKey: string;
  accessUrl?: string | null;
}
