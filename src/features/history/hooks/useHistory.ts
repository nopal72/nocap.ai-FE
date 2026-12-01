"use client";

import { useState, useCallback, useRef } from "react";
import { formatApiErrorMessage, parseApiError } from "@/lib/api-error";
import {
  clampHistoryLimit,
  DEFAULT_HISTORY_LIMIT,
  fetchHistoryList,
} from "../api/history.api";
import type {
  FetchStatus,
  HistoryItem,
  PageInfo,
  UseHistoryProps,
} from "../types/history.types";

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
      if (isFetchingRef.current) return;

      isFetchingRef.current = true;
      setStatus("loading");
      setError(null);

      try {
        const { items: newItems, pageInfo: newPageInfo } = await fetchHistoryList({
          limit: clampedLimit,
          cursor,
        });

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
