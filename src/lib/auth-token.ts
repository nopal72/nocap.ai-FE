import Cookies from "js-cookie";

export const AUTH_TOKEN_COOKIE = "auth_token";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  const cookieToken = Cookies.get(AUTH_TOKEN_COOKIE);
  if (cookieToken) {
    return cookieToken;
  }

  return localStorage.getItem("session_token");
}

export function setAuthToken(token: string): void {
  Cookies.set(AUTH_TOKEN_COOKIE, token, {
    path: "/",
    sameSite: "lax",
    secure: typeof window !== "undefined" && window.location.protocol === "https:",
  });
}

export function clearAuthToken(): void {
  Cookies.remove(AUTH_TOKEN_COOKIE, { path: "/" });
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("session_token");
  }
}

export function hasAuthToken(): boolean {
  return Boolean(getAuthToken());
}
