import { http, HttpResponse } from "msw";
import { env } from "@/config/env";
import { getMockAuthSessionOverride } from "./session-store";

import user from "./data/userData.json";

const API_BASE_URL = env.PUBLIC_BACKEND_URL;

/**
 * Handlers only match the absolute backend origin. In the browser, all API
 * traffic goes through the same-origin BFF (`/api/proxy/...`), where the
 * HttpOnly session cookie is not readable by the service worker. Letting those
 * requests reach the BFF keeps a single source of truth: the Node MSW server
 * (see `src/instrumentation.ts`) handles the outgoing backend fetch with the
 * cookie that the BFF forwards. The browser worker only mocks requests that
 * bypass the BFF, such as the pre-signed S3 upload.
 */
const API_PREFIXES = API_BASE_URL ? [API_BASE_URL] : [];
const AUTH_PREFIXES = API_BASE_URL ? [`${API_BASE_URL}/auth`, `${API_BASE_URL}/api/auth`] : [];

const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
  "auth_token",
] as const;

// The mock runs over plain HTTP locally, so it uses the non-`__Secure-` cookie
// name. The BFF forwards this header to the frontend origin, which lets the
// route guard and DAL see a real session right after sign-in.
const MOCK_SESSION_COOKIE =
  "better-auth.session_token=mock-session; Path=/; HttpOnly; SameSite=Lax";
const EXPIRED_MOCK_SESSION_COOKIE = "better-auth.session_token=; Path=/; Max-Age=0; SameSite=Lax";

// Mirrors the contract: sign-in/sign-up expose the session token in the
// `set-auth-token` response header. The BFF stores it and replays it as a
// bearer token for feature routes.
const MOCK_SESSION_TOKEN = user.token;
const MOCK_SIGN_UP_SESSION_TOKEN = "MOCK_SESSION_JWT_TOKEN";

let mockSessionActive = false;

const ACCEPTED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_UPLOAD_SIZE_BYTES = 5_242_880;
const DEFAULT_HISTORY_LIMIT = 20;
const MAX_HISTORY_LIMIT = 50;
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_WINDOW_MS = 60_000;

const generateRequestTimestamps = new Map<string, number[]>();

function apiError(
  status: number,
  message: string,
  code: string,
  hint?: string,
  headers?: HeadersInit
) {
  return HttpResponse.json(
    {
      status,
      message,
      code,
      ...(hint ? { hint } : {}),
    },
    { status, ...(headers ? { headers } : {}) }
  );
}

function getBearerToken(request: Request): string | null {
  const authHeader = request.headers.get("Authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice("Bearer ".length).trim();
    return token.length > 0 ? token : null;
  }
  return null;
}

function hasSessionCookie(request: Request): boolean {
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) return false;

  return cookieHeader.split(";").some((pair) => {
    const [rawName, ...rest] = pair.trim().split("=");
    const name = rawName?.trim();
    const value = rest.join("=").trim();
    return value.length > 0 && (SESSION_COOKIE_NAMES as readonly string[]).includes(name ?? "");
  });
}

function isMockSessionActive(): boolean {
  const override = getMockAuthSessionOverride();
  return override !== null ? override : mockSessionActive;
}

/**
 * Session routes accept either the cookie or a bearer token, matching the
 * Better Auth contract.
 */
function requireAuth(request: Request): Response | string {
  const token = getBearerToken(request);
  if (token) return token;

  if (hasSessionCookie(request)) return "cookie-session";
  if (isMockSessionActive()) return "mock-session";

  return apiError(401, "Unauthorized", "AUTH_REQUIRED");
}

/**
 * Feature routes require `Authorization: Bearer <session token>` per the API
 * contract. The BFF obtains the token from the sign-in response and attaches
 * it automatically, so local behavior mirrors the deployed backend.
 */
function requireBearer(request: Request): Response | string {
  const token = getBearerToken(request);
  if (token) return token;

  return apiError(401, "Unauthorized", "AUTH_REQUIRED", "Missing bearer session token");
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (generateRequestTimestamps.get(key) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    generateRequestTimestamps.set(key, recent);
    return true;
  }
  recent.push(now);
  generateRequestTimestamps.set(key, recent);
  return false;
}

function clampHistoryLimit(rawLimit: string | null): number {
  if (!rawLimit) return DEFAULT_HISTORY_LIMIT;
  const parsed = Number.parseInt(rawLimit, 10);
  if (Number.isNaN(parsed)) return DEFAULT_HISTORY_LIMIT;
  return Math.min(Math.max(1, parsed), MAX_HISTORY_LIMIT);
}

const authHandlers = AUTH_PREFIXES.flatMap((prefix) => [
  http.post(`${prefix}/sign-in/email`, async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      password?: string;
    };

    if (!body.email || !body.password || body.email === "invalid@example.com") {
      return apiError(401, "Invalid email or password", "INVALID_CREDENTIALS");
    }

    mockSessionActive = true;
    return HttpResponse.json(user, {
      headers: {
        "Set-Cookie": MOCK_SESSION_COOKIE,
        "set-auth-token": MOCK_SESSION_TOKEN,
      },
    });
  }),

  http.post(`${prefix}/sign-up/email`, async ({ request }) => {
    const newUserRequest = (await request.json().catch(() => ({}))) as {
      email?: string;
      name?: string;
      image?: string;
    };

    if (newUserRequest.email === "used@example.com") {
      return apiError(409, "Email already in use", "EMAIL_IN_USE");
    }

    if (!newUserRequest.email || !newUserRequest.name) {
      return apiError(422, "Email and name are required", "VALIDATION_FAILED");
    }

    mockSessionActive = true;
    const now = new Date().toISOString();
    return HttpResponse.json(
      {
        token: MOCK_SIGN_UP_SESSION_TOKEN,
        user: {
          id: `usr_${Math.random().toString(36).substring(2, 9)}`,
          email: newUserRequest.email,
          name: newUserRequest.name,
          image: newUserRequest.image || null,
          emailVerified: false,
          createdAt: now,
          updatedAt: now,
        },
      },
      {
        status: 201,
        headers: {
          "Set-Cookie": MOCK_SESSION_COOKIE,
          "set-auth-token": MOCK_SIGN_UP_SESSION_TOKEN,
        },
      }
    );
  }),

  http.post(`${prefix}/sign-in/social`, async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as {
      provider?: string;
      callbackURL?: string;
    };

    if (body.provider && body.provider !== "google") {
      return apiError(400, "Invalid provider or token", "INVALID_PROVIDER");
    }

    mockSessionActive = true;
    const now = new Date().toISOString();
    return HttpResponse.json(
      {
        token: MOCK_SESSION_TOKEN,
        user: {
          id: user.user.id,
          name: user.user.name,
          email: "jane@example.com",
          emailVerified: true,
          image: user.user.image,
          createdAt: now,
          updatedAt: now,
        },
        url: body.callbackURL || "/dashboard",
        redirect: true,
      },
      {
        headers: {
          "Set-Cookie": MOCK_SESSION_COOKIE,
          "set-auth-token": MOCK_SESSION_TOKEN,
        },
      }
    );
  }),

  http.post(`${prefix}/sign-out`, () => {
    mockSessionActive = false;
    return HttpResponse.json(
      { success: true },
      { headers: { "Set-Cookie": EXPIRED_MOCK_SESSION_COOKIE } }
    );
  }),

  http.get(`${prefix}/get-session`, ({ request }) => {
    const auth = requireAuth(request);
    if (auth instanceof Response) return auth;

    const bearerToken = getBearerToken(request);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    return HttpResponse.json({
      session: {
        id: "sess_123",
        token: bearerToken || user.token,
        userId: user.user.id,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        expiresAt: expiresAt.toISOString(),
        ipAddress: "127.0.0.1",
        userAgent: "Mozilla/5.0",
      },
      user: user.user,
    });
  }),
]);

const apiHandlers = API_PREFIXES.flatMap((prefix) => [
  // =================================================================
  // == IMAGE PROCESSING HANDLERS
  // =================================================================

  http.post(`${prefix}/image/get-presign-url`, async ({ request }) => {
    const auth = requireBearer(request);
    if (auth instanceof Response) return auth;

    const { contentType, fileName, fileSize } = (await request.json().catch(() => ({}))) as {
      contentType?: string;
      fileName?: string;
      fileSize?: number;
    };

    if (!contentType || !ACCEPTED_IMAGE_MIME_TYPES.has(contentType)) {
      return apiError(400, "Unsupported content type", "UNSUPPORTED_CONTENT_TYPE");
    }

    if (
      fileSize !== undefined &&
      (typeof fileSize !== "number" || fileSize < 1 || fileSize > MAX_UPLOAD_SIZE_BYTES)
    ) {
      return apiError(
        422,
        `File size must be between 1 and ${MAX_UPLOAD_SIZE_BYTES} bytes`,
        "VALIDATION_FAILED"
      );
    }

    const safeFileName = fileName || "upload.png";
    const fileKey = `users/usr_123/posts/${Date.now()}-${safeFileName}`;

    return HttpResponse.json({
      uploadUrl: `https://mock-bucket.s3.amazonaws.com/${fileKey}?Signature=mock`,
      fileKey,
      bucket: "my-bucket",
      region: "us-east-1",
      expiresIn: 300,
      maxSize: MAX_UPLOAD_SIZE_BYTES,
    });
  }),

  http.post(`${prefix}/image/get-access-url`, async ({ request }) => {
    const auth = requireBearer(request);
    if (auth instanceof Response) return auth;

    const { fileKey } = (await request.json().catch(() => ({}))) as {
      fileKey?: string;
    };

    if (!fileKey || fileKey.includes("forbidden")) {
      return apiError(403, "You do not have access to this file", "FORBIDDEN");
    }

    return HttpResponse.json({
      accessUrl: `https://mock-bucket.s3.amazonaws.com/${fileKey}?Signature=mock`,
      fileKey,
      bucket: "my-bucket",
      region: "us-east-1",
      expiresIn: 300,
    });
  }),

  // =================================================================
  // == AI GENERATION & HISTORY HANDLERS
  // =================================================================

  http.post(`${prefix}/generate/from-image`, async ({ request }) => {
    const auth = requireBearer(request);
    if (auth instanceof Response) return auth;

    const { fileKey } = (await request.json().catch(() => ({}))) as {
      fileKey?: string;
    };

    if (fileKey?.includes("rate-limit") || isRateLimited(auth)) {
      return apiError(429, "Too Many Requests", "RATE_LIMITED", undefined, {
        "Retry-After": "60",
      });
    }

    if (!fileKey) {
      return apiError(422, "fileKey is required", "VALIDATION_FAILED");
    }

    if (fileKey.includes("not-found")) {
      return apiError(
        400,
        "Image URL not accessible",
        "IMAGE_FETCH_FAILED",
        "Ensure the image is publicly accessible or provide a valid signed URL."
      );
    }

    return HttpResponse.json({
      imageUrl: `https://mock-bucket.s3.amazonaws.com/${fileKey}?Signature=mock`,
      curation: {
        isAppropriate: true,
        labels: ["outdoor", "landscape", "nature"],
        risk: "low",
        notes: "No sensitive content detected.",
      },
      caption: {
        text: "Sunset hues over the quiet coastline.",
        alternatives: ["Golden hour by the sea.", "A calm evening embracing the shore."],
      },
      songs: [
        {
          title: "Ocean Eyes",
          artist: "Billie Eilish",
          reason: "Calm coastal vibe",
        },
        {
          title: "Sunset Lover",
          artist: "Petit Biscuit",
          reason: "Warm sunset mood",
        },
      ],
      topics: [
        { topic: "Travel", confidence: 0.94 },
        { topic: "Photography", confidence: 0.89 },
        { topic: "Nature", confidence: 0.87 },
      ],
      engagement: {
        estimatedScore: 0.78,
        estimatedLikes: 10,
        drivers: ["color palette", "subject clarity"],
        suggestions: ["Add a human subject", "Include location tag"],
      },
      meta: { language: "en", generatedAt: new Date().toISOString() },
    });
  }),

  http.get(`${prefix}/generate/history`, ({ request }) => {
    const auth = requireBearer(request);
    if (auth instanceof Response) return auth;

    const url = new URL(request.url);
    const limit = clampHistoryLimit(url.searchParams.get("limit"));
    const cursor = url.searchParams.get("cursor");

    const allItems = Array.from({ length: 50 }, (_, i) => ({
      id: `hist_${String(i + 1).padStart(3, "0")}`,
      fileKey: `users/123/posts/foto-unik-${i + 1}.jpg`,
      imageUrl: `https://mock-bucket.s3.amazonaws.com/users/123/posts/foto-unik-${i + 1}.jpg`,
      engagement: {
        estimatedScore: Number((0.75 + ((i + 1) % 20) * 0.01).toFixed(2)),
      },
      createdAt: new Date(
        new Date("2025-12-03T10:00:00Z").getTime() - i * 60 * 60 * 1000
      ).toISOString(),
    }));

    let startIndex = 0;
    if (cursor) {
      const cursorIndex = allItems.findIndex((item) => item.id === cursor);
      if (cursorIndex !== -1) {
        startIndex = cursorIndex + 1;
      }
    }

    const paginatedItems = allItems.slice(startIndex, startIndex + limit);
    const hasNextPage = startIndex + limit < allItems.length;
    const nextCursor = hasNextPage ? (paginatedItems[paginatedItems.length - 1]?.id ?? null) : null;

    return HttpResponse.json({
      items: paginatedItems,
      pageInfo: {
        limit,
        nextCursor,
        hasNextPage,
      },
    });
  }),

  http.get(`${prefix}/generate/history/:id`, ({ params, request }) => {
    const auth = requireBearer(request);
    if (auth instanceof Response) return auth;

    const { id } = params;

    if (!id || typeof id !== "string" || !id.startsWith("hist_")) {
      return apiError(400, "Invalid history ID", "VALIDATION_FAILED");
    }

    const itemNumber = Number.parseInt(id.replace("hist_", ""), 10);
    if (Number.isNaN(itemNumber) || itemNumber < 1 || itemNumber > 50) {
      return apiError(404, "Not Found", "NOT_FOUND");
    }

    const baseDate = new Date("2025-12-03T10:00:00Z");
    const itemDate = new Date(baseDate.getTime() - (itemNumber - 1) * 60 * 60 * 1000);
    const fileKey = `users/123/posts/foto-unik-${itemNumber}.jpg`;

    return HttpResponse.json({
      item: {
        id,
        fileKey,
        imageUrl: `https://mock-bucket.s3.amazonaws.com/${fileKey}`,
        curation: {
          isAppropriate: true,
          labels: ["outdoor", "landscape", "nature"],
          risk: "low",
          notes: "No sensitive content detected.",
        },
        caption: {
          text: `Sunset hues over the quiet coastline - Image ${itemNumber}.`,
          alternatives: [
            `Golden hour by the sea - Image ${itemNumber}.`,
            `A calm evening embracing the shore - Image ${itemNumber}.`,
          ],
        },
        songs: [
          {
            title: "Ocean Eyes",
            artist: "Billie Eilish",
            reason: "Calm coastal vibe",
          },
          {
            title: "Sunset Lover",
            artist: "Petit Biscuit",
            reason: "Warm sunset mood",
          },
        ],
        topics: [
          { topic: "Travel", confidence: 0.94 },
          { topic: "Photography", confidence: 0.89 },
          { topic: "Nature", confidence: 0.87 },
        ],
        engagement: {
          estimatedScore: Number((0.75 + (itemNumber % 20) * 0.01).toFixed(2)),
          estimatedLikes: 10 + itemNumber,
          drivers: ["color palette", "subject clarity", "composition"],
          suggestions: ["Add a human subject", "Include location tag", "Use relevant hashtags"],
        },
        meta: {
          language: "en",
          generatedAt: itemDate.toISOString(),
        },
      },
    });
  }),
]);

export const handlers = [
  ...authHandlers,
  ...apiHandlers,
  http.put("https://mock-bucket.s3.amazonaws.com/*", async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return new HttpResponse(null, { status: 200 });
  }),
];
