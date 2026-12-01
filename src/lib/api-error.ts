import axios, { type AxiosInstance } from "axios";

export interface ApiErrorPayload {
  status: number;
  message: string;
  code: string;
  hint?: string;
}

export interface ParsedApiError extends ApiErrorPayload {
  retryAfterSeconds?: number;
  isRateLimited: boolean;
}

const DEFAULT_RATE_LIMIT_SECONDS = 60;

type RawHeaders = Record<string, unknown> & {
  get?: (name: string) => unknown;
};

function getHeaderValue(headers: unknown, targetName: string): string | undefined {
  if (!headers || typeof headers !== "object") return undefined;

  const h = headers as RawHeaders;
  if (typeof h.get === "function") {
    const val = h.get(targetName);
    return val != null ? String(val) : undefined;
  }

  const lowerTarget = targetName.toLowerCase();
  for (const [key, val] of Object.entries(h)) {
    if (key.toLowerCase() === lowerTarget && val != null) {
      return String(val);
    }
  }
  return undefined;
}

function parseRetryAfterSeconds(headers: unknown): number | undefined {
  const retryAfter = getHeaderValue(headers, "retry-after");
  if (retryAfter) {
    const numeric = Number(retryAfter);
    if (!Number.isNaN(numeric) && numeric > 0) {
      return Math.ceil(numeric);
    }
    const dateMs = Date.parse(retryAfter);
    if (!Number.isNaN(dateMs)) {
      const diffSeconds = Math.ceil((dateMs - Date.now()) / 1000);
      return Math.max(1, diffSeconds);
    }
  }

  const rateLimitReset = getHeaderValue(headers, "x-ratelimit-reset");
  if (rateLimitReset) {
    const numeric = Number(rateLimitReset);
    if (!Number.isNaN(numeric) && numeric > 0) {
      // Epoch milliseconds
      if (numeric > 1e12) {
        return Math.max(1, Math.ceil((numeric - Date.now()) / 1000));
      }
      // Epoch seconds
      if (numeric > 1e9) {
        return Math.max(1, Math.ceil(numeric - Date.now() / 1000));
      }
      // Relative seconds
      return Math.ceil(numeric);
    }
  }

  return undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

const PARSED_ERROR_KEY = "parsedError";

export function parseApiError(error: unknown): ParsedApiError {
  if (axios.isAxiosError(error)) {
    const preParsed = (error as unknown as Record<string, unknown>)[PARSED_ERROR_KEY];
    if (isRecord(preParsed) && typeof preParsed.code === "string") {
      return preParsed as unknown as ParsedApiError;
    }

    if (error.response) {
      const { status: httpStatus, statusText, data, headers } = error.response;
      const body = isRecord(data) ? data : {};

      const status = typeof body.status === "number" ? body.status : httpStatus;
      const code =
        typeof body.code === "string" && body.code.length > 0
          ? body.code
          : status === 429
            ? "RATE_LIMITED"
            : "UNKNOWN_ERROR";
      const message =
        typeof body.message === "string" && body.message.length > 0
          ? body.message
          : statusText || error.message || "An error occurred during the request.";
      const hint =
        typeof body.hint === "string" && body.hint.length > 0 ? body.hint : undefined;

      const isRateLimited = status === 429 || code === "RATE_LIMITED";
      const retryAfterSeconds = isRateLimited
        ? (parseRetryAfterSeconds(headers) ?? DEFAULT_RATE_LIMIT_SECONDS)
        : undefined;

      return {
        status,
        message,
        code,
        ...(hint !== undefined ? { hint } : {}),
        ...(retryAfterSeconds !== undefined ? { retryAfterSeconds } : {}),
        isRateLimited,
      };
    }

    return {
      status: 0,
      code: error.code || "NETWORK_ERROR",
      message: error.message || "Network error. Please check your connection.",
      isRateLimited: false,
    };
  }

  if (error instanceof Error) {
    return {
      status: 0,
      code: "CLIENT_ERROR",
      message: error.message || "An unexpected error occurred.",
      isRateLimited: false,
    };
  }

  return {
    status: 0,
    code: "UNKNOWN_ERROR",
    message: "An unexpected error occurred.",
    isRateLimited: false,
  };
}

export function formatApiErrorMessage(parsed: ParsedApiError): string {
  if (parsed.isRateLimited) {
    const seconds = parsed.retryAfterSeconds ?? DEFAULT_RATE_LIMIT_SECONDS;
    const base = `Too many requests. Please wait ${seconds} seconds before trying again.`;
    return parsed.hint ? `${base} ${parsed.hint}` : base;
  }

  return parsed.hint ? `${parsed.message} (${parsed.hint})` : parsed.message;
}

export function attachErrorInterceptor(client: AxiosInstance): void {
  client.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      if (axios.isAxiosError(error)) {
        (error as unknown as Record<string, unknown>)[PARSED_ERROR_KEY] =
          parseApiError(error);
      }
      return Promise.reject(error);
    }
  );
}
