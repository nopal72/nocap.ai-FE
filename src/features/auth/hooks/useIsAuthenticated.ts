"use client";

import { useSyncExternalStore } from "react";
import { hasClientAuthToken } from "../api/auth.api";

function subscribeToAuth(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("focus", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("focus", callback);
  };
}

function getAuthSnapshot() {
  return hasClientAuthToken();
}

function getAuthServerSnapshot() {
  return false;
}

/**
 * Reads the `auth_token` cookie as an external store so authentication state
 * can be derived during render without a `setState` inside an effect.
 */
export function useIsAuthenticated() {
  return useSyncExternalStore(subscribeToAuth, getAuthSnapshot, getAuthServerSnapshot);
}
