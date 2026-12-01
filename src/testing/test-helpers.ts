import { clearAuthToken, setAuthToken } from "@/lib/auth-token";

/**
 * Helper function untuk set mock token untuk development/testing
 * Gunakan ini hanya saat developing tanpa backend authentication
 */
export const setMockAuthToken = () => {
  const mockToken = "MOCK_JWT_TOKEN_FOR_DEVELOPMENT";
  setAuthToken(mockToken);
  console.log("[Test Helper] Mock token set:", mockToken);
};

/**
 * Helper function untuk clear mock token
 */
export const clearMockAuthToken = () => {
  clearAuthToken();
  console.log("[Test Helper] Mock token cleared");
};
