import type { ApiFailure, ApiFieldError, ApiResult, ApiSuccess } from "./types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
const API_PREFIX = "/api/v1";

const NO_REFRESH_PATHS = ["/auth/login", "/auth/refresh", "/auth/accept-invite", "/auth/logout"];

const PUBLIC_ROUTES = ["/login", "/accept-invite"];

const REQUEST_TIMEOUT_MS = 60_000;

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: ApiFieldError[];

  constructor(message: string, code: string, status: number, details?: ApiFieldError[]) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }

  get isValidation() {
    return this.status === 422 || this.status === 400 || Boolean(this.details?.length);
  }
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  query?: Record<string, unknown>;
  skipAuthRedirect?: boolean;
}

function buildUrl(path: string, query?: Record<string, unknown>) {
  const url = new URL(`${API_PREFIX}${path}`, BASE_URL);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

function onPublicRoute() {
  if (typeof window === "undefined") return false;
  return PUBLIC_ROUTES.some((route) => window.location.pathname.startsWith(route));
}

function redirectToLogin() {
  if (typeof window === "undefined") return;
  if (onPublicRoute()) return;
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.href = "/login";
}

let refreshInFlight: Promise<boolean> | null = null;

function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = fetch(buildUrl("/auth/refresh"), {
      method: "POST",
      credentials: "include",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: { "Content-Type": "application/json" },
    })
      .then((response) => response.ok)
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

async function parseEnvelope<T>(response: Response): Promise<ApiResult<T>> {
  if (response.status === 204 || response.headers.get("content-length") === "0") {
    return { data: undefined as T };
  }

  let payload: ApiSuccess<T> | ApiFailure;
  try {
    payload = (await response.json()) as ApiSuccess<T> | ApiFailure;
  } catch {
    throw new ApiError(
      response.ok ? "Received an invalid response from the server." : response.statusText,
      "INVALID_RESPONSE",
      response.status,
    );
  }

  if (!response.ok || payload.success === false) {
    const failure = payload as ApiFailure;
    throw new ApiError(
      failure.error?.message ?? "Something went wrong. Please try again.",
      failure.error?.code ?? "UNKNOWN_ERROR",
      response.status,
      failure.error?.details,
    );
  }

  const success = payload as ApiSuccess<T>;
  return { data: success.data, meta: success.meta };
}

function toTransportError(error: unknown): ApiError {
  if (error instanceof DOMException && error.name === "TimeoutError") {
    return new ApiError(
      "The server did not respond in time. It may be starting up after a period of inactivity.",
      "TIMEOUT",
      0,
    );
  }
  return new ApiError(
    "Could not reach the server. Check your connection and try again.",
    "NETWORK_ERROR",
    0,
  );
}

async function send(path: string, options: RequestOptions): Promise<Response> {
  const { body, query, skipAuthRedirect: _skip, headers, signal, ...rest } = options;
  void _skip;

  try {
    return await fetch(buildUrl(path, query), {
      ...rest,
      signal: signal ?? AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      credentials: "include",
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    throw toTransportError(error);
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResult<T>> {
  let response = await send(path, options);

  const mayRefresh =
    !NO_REFRESH_PATHS.some((candidate) => path.startsWith(candidate)) &&
    !(options.skipAuthRedirect && onPublicRoute());

  if (response.status === 401 && mayRefresh) {
    const refreshed = await refreshSession();

    if (refreshed) {
      response = await send(path, options);
      if (response.status === 401 && !options.skipAuthRedirect) {
        redirectToLogin();
      }
    } else if (!options.skipAuthRedirect) {
      redirectToLogin();
    }
  }

  return parseEnvelope<T>(response);
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "GET" }).then((result) => result.data),

  getList: <T>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "GET" }),

  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "POST", body }).then((result) => result.data),

  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "PATCH", body }).then((result) => result.data),

  delete: <T = void>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }).then((result) => result.data),
};

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function errorMessage(error: unknown, fallback = "Something went wrong.") {
  return isApiError(error) ? error.message : fallback;
}
