/**
 * Development-only session override for MSW handlers.
 */
let mockSessionOverride: boolean | null = null;

export const setMockAuthSession = (authenticated = true) => {
  mockSessionOverride = authenticated;
};

export const clearMockAuthSession = () => {
  mockSessionOverride = false;
};

export const getMockAuthSessionOverride = (): boolean | null => mockSessionOverride;
