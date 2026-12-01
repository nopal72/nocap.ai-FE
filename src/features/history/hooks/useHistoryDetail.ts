"use client";

import { useState, useCallback } from "react";
import { formatApiErrorMessage, parseApiError } from "@/lib/api-error";
import { fetchHistoryDetail } from "../api/history.api";
import type { DetailedHistoryItem, FetchStatus } from "../types/history.types";

/**
 * Custom hook to fetch detailed history for a specific entry.
 *
 * @param {string} historyId - The ID of the history entry to fetch
 * @returns An object containing the history item, fetch status, and fetch function
 */
export const useHistoryDetail = (historyId?: string) => {
  const [item, setItem] = useState<DetailedHistoryItem | null>(null);
  const [status, setStatus] = useState<FetchStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async (id: string) => {
    if (!id) {
      setError("History ID is required");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setError(null);

    try {
      const detailedItem = await fetchHistoryDetail(id);
      setItem(detailedItem);
      setStatus("success");
    } catch (err: unknown) {
      const parsed = parseApiError(err);
      setError(formatApiErrorMessage(parsed) || "Failed to fetch history detail.");
      setStatus("error");
    }
  }, []);

  const loadDetail = useCallback(async () => {
    if (historyId) {
      await fetchDetail(historyId);
    }
  }, [historyId, fetchDetail]);

  return { item, status, error, fetchDetail, loadDetail };
};
