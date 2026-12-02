"use client";

import { useCallback, useState } from "react";
import { formatApiErrorMessage, parseApiError } from "@/lib/api-error";
import { fetchHistoryDetail } from "../api/history-api";
import type { DetailedHistoryItem, FetchStatus } from "../types/history";

/**
 * Fetches detailed history for a specific entry.
 */
export const useHistoryDetail = () => {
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

  return { item, status, error, fetchDetail };
};
