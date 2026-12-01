import { useState, useCallback, useRef } from "react";
import { apiClient } from "@/lib/api-client";
import { formatApiErrorMessage, parseApiError } from "@/lib/api-error";
import { getAuthToken } from "@/lib/auth-token";

export const DEFAULT_HISTORY_LIMIT = 20;
export const MAX_HISTORY_LIMIT = 50;

function clampHistoryLimit(limit: number): number {
  if (!Number.isFinite(limit)) return DEFAULT_HISTORY_LIMIT;
  return Math.min(Math.max(1, Math.floor(limit)), MAX_HISTORY_LIMIT);
}

/**
 * Type definitions based on the API contract for generation history.
 */
export interface HistoryItem {
  id: string;
  fileKey: string;
  imageUrl: string;
  engagement: { estimatedScore: number } | null;
  createdAt: string;
}

interface PageInfo {
  limit: number;
  nextCursor: string | null;
  hasNextPage: boolean;
}

interface HistoryResponse {
  items: HistoryItem[];
  pageInfo: PageInfo;
}

type FetchStatus = "idle" | "loading" | "success" | "error";

interface UseHistoryProps {
  limit?: number;
}

/**
 * Custom hook to fetch and manage generation history with cursor-based pagination.
 *
 * @param {UseHistoryProps} options - Configuration options for the hook, like page limit.
 * @returns An object containing the history items, fetch status, and pagination controls.
 */
export const useHistory = ({ limit = DEFAULT_HISTORY_LIMIT }: UseHistoryProps = {}) => {
  const clampedLimit = clampHistoryLimit(limit);
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [pageInfo, setPageInfo] = useState<PageInfo>({
    limit: clampedLimit,
    nextCursor: null,
    hasNextPage: true,
  });
  const [status, setStatus] = useState<FetchStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const isFetchingRef = useRef(false);

  const fetchHistory = useCallback(
    async (cursor?: string | null) => {
      // Prevent multiple simultaneous requests
      if (isFetchingRef.current) return;

      isFetchingRef.current = true;
      setStatus("loading");
      setError(null);

      const token = getAuthToken();

      try {
        const params: Record<string, string | number> = {
          limit: clampedLimit,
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
        const { items: newItems, pageInfo: newPageInfo } = response.data;

        setItems((prev) => (cursor ? [...prev, ...newItems] : newItems));
        setPageInfo(newPageInfo);
        setStatus("success");
      } catch (err: unknown) {
        const parsed = parseApiError(err);
        setError(formatApiErrorMessage(parsed) || "Failed to fetch history.");
        setStatus("error");
      } finally {
        isFetchingRef.current = false;
      }
    },
    [clampedLimit]
  );

  const fetchNextPage = useCallback(() => {
    if (pageInfo.hasNextPage && !isFetchingRef.current) {
      fetchHistory(pageInfo.nextCursor);
    }
  }, [fetchHistory, pageInfo.hasNextPage, pageInfo.nextCursor]);

  const loadFirstPage = useCallback(() => {
    if (!isFetchingRef.current) {
      fetchHistory();
    }
  }, [fetchHistory]);

  return { items, status, error, pageInfo, fetchNextPage, loadFirstPage };
};
