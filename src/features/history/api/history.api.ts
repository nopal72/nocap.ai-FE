import { apiClient } from "@/lib/api-client";
import { getAuthToken } from "@/lib/auth-token";
import type {
  DetailedHistoryItem,
  HistoryDetailResponse,
  HistoryResponse,
} from "../types/history.types";

export const DEFAULT_HISTORY_LIMIT = 20;
export const MAX_HISTORY_LIMIT = 50;

export function clampHistoryLimit(limit: number): number {
  if (!Number.isFinite(limit)) return DEFAULT_HISTORY_LIMIT;
  return Math.min(Math.max(1, Math.floor(limit)), MAX_HISTORY_LIMIT);
}

/**
 * Fetches a paginated list of generation history items.
 */
export async function fetchHistoryList({
  limit,
  cursor,
}: {
  limit: number;
  cursor?: string | null;
}): Promise<HistoryResponse> {
  const token = getAuthToken();
  const params: Record<string, string | number> = {
    limit: clampHistoryLimit(limit),
  };
  if (cursor) {
    params.cursor = cursor;
  }

  const response = await apiClient.get<HistoryResponse>("/generate/history", {
    params,
    ...(token
      ? {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      : {}),
  });

  return response.data;
}

/**
 * Fetches detailed generation history for a specific entry ID.
 */
export async function fetchHistoryDetail(id: string): Promise<DetailedHistoryItem> {
  const response = await apiClient.get<HistoryDetailResponse>(`/generate/history/${id}`);
  return response.data.item;
}
