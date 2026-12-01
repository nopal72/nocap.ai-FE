export interface HistoryItem {
  id: string;
  fileKey: string;
  imageUrl: string;
  engagement: { estimatedScore: number } | null;
  createdAt: string;
}

export interface PageInfo {
  limit: number;
  nextCursor: string | null;
  hasNextPage: boolean;
}

export interface HistoryResponse {
  items: HistoryItem[];
  pageInfo: PageInfo;
}

export interface DetailedHistoryItem {
  id: string;
  fileKey: string;
  accessUrl?: string;
  tasks?: string[];
  imageUrl?: string;
  curation: {
    isAppropriate: boolean;
    labels: string[];
    risk: string;
    notes: string;
  };
  caption: {
    text: string;
    alternatives: string[];
  };
  songs: Array<{
    title: string;
    artist: string;
    reason: string;
  }>;
  topics: Array<{
    topic: string;
    confidence: number;
  }>;
  engagement: {
    estimatedScore: number;
    estimatedLikes?: number;
    drivers: string[];
    suggestions: string[];
  };
  meta: {
    language: string;
    generatedAt: string;
  };
}

export interface HistoryDetailResponse {
  item: DetailedHistoryItem;
}

export type FetchStatus = "idle" | "loading" | "success" | "error";

export interface UseHistoryProps {
  limit?: number;
}
