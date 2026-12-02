"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatApiErrorMessage, parseApiError } from "@/lib/api-error";
import { clampHistoryLimit, DEFAULT_HISTORY_LIMIT, fetchHistoryList } from "../api/history-api";
import type { FetchStatus, HistoryItem, PageInfo, UseHistoryProps } from "../types/history";

/**
 * Fetches generation history with cursor-based pagination and loads the first
 * page automatically on mount.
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
  const hasLoadedRef = useRef(false);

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

  const loadFirstPage = useCallback(() => {
    if (!isFetchingRef.current) {
      void fetchHistory();
    }
  }, [fetchHistory]);

  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    loadFirstPage();
  }, [loadFirstPage]);

  const fetchNextPage = useCallback(() => {
    if (pageInfo.hasNextPage && !isFetchingRef.current) {
      void fetchHistory(pageInfo.nextCursor);
    }
  }, [fetchHistory, pageInfo.hasNextPage, pageInfo.nextCursor]);

  return { items, status, error, pageInfo, fetchNextPage, loadFirstPage };
};
