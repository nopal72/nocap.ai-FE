/**
 * Development/testing session helpers.
 * With HttpOnly cookie auth, session state is managed by the backend/MSW handlers.
 */
let mockSessionOverride: boolean | null = null;

export const setMockAuthSession = (authenticated = true) => {
  mockSessionOverride = authenticated;
  console.log("[Test Helper] Mock auth session set:", authenticated);
};

export const clearMockAuthSession = () => {
  mockSessionOverride = false;
  console.log("[Test Helper] Mock auth session cleared");
};

export const getMockAuthSessionOverride = (): boolean | null => mockSessionOverride;
