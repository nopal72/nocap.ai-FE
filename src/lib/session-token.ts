/**
 * Better Auth exposes the opaque session token through the `set-auth-token`
 * response header. The BFF stores it in an HttpOnly cookie on the frontend
 * origin and replays it as `Authorization: Bearer <token>` when calling the
 * backend. Feature routes require that bearer scheme per the API contract,
 * while the token itself never reaches JavaScript.
 */
export const SESSION_TOKEN_COOKIE = "nocap.session_token";

const SESSION_TOKEN_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export function serializeSessionTokenCookie(token: string, secure: boolean): string {
  const attributes = [
    `${SESSION_TOKEN_COOKIE}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_TOKEN_MAX_AGE_SECONDS}`,
  ];

  if (secure) {
    attributes.push("Secure");
  }

  return attributes.join("; ");
}

export function serializeExpiredSessionTokenCookie(secure: boolean): string {
  const attributes = [
    `${SESSION_TOKEN_COOKIE}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];

  if (secure) {
    attributes.push("Secure");
  }

  return attributes.join("; ");
}
