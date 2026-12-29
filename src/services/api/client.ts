
import { API_CONFIG } from "./config";
import { ApiError, getApiErrorMessage } from "./errors";
import type {
  ApiErrorResponse,
  ApiRequestOptions,
} from "./types";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface TokenRefreshResponse {
  access: string;
  refresh?: string;
}

export const AUTH_EXPIRED_EVENT = "openplm:auth-expired";

const TOKEN_REFRESH_ENDPOINT = "/accounts/token/refresh/";

let refreshPromise: Promise<string> | null = null;

async function readErrorData(
  response: Response,
): Promise<ApiErrorResponse | null> {
  const contentType = response.headers.get("content-type");

  if (!contentType?.includes("application/json")) {
    return null;
  }

  const parsed: unknown = await response.json().catch(() => null);

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return null;
  }

  return parsed as ApiErrorResponse;
}

function expireSession(): void {
  localStorage.removeItem(API_CONFIG.ACCESS_TOKEN_KEY);
  localStorage.removeItem(API_CONFIG.REFRESH_TOKEN_KEY);

  window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
}

async function refreshAccessToken(): Promise<string> {
  const refreshToken = localStorage.getItem(
    API_CONFIG.REFRESH_TOKEN_KEY,
  );

  if (!refreshToken) {
    expireSession();

    throw new ApiError(
      "Your session has expired. Please sign in again.",
      401,
    );
  }

  // Share one refresh request between simultaneous API failures.
  if (!refreshPromise) {
    const pendingRefresh = (async (): Promise<string> => {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${TOKEN_REFRESH_ENDPOINT}`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            refresh: refreshToken,
          }),
        },
      );

      if (!response.ok) {
        const errorData = await readErrorData(response);

        const error = new ApiError(
          getApiErrorMessage(
            errorData,
            `Token refresh failed with status ${response.status}.`,
          ),
          response.status,
          errorData,
        );

        if (response.status === 400 || response.status === 401) {
          expireSession();
        }

        throw error;
      }

      const data = await response.json() as TokenRefreshResponse;

      if (!data || typeof data.access !== "string" || !data.access) {
        expireSession();

        throw new ApiError(
          "The token refresh response is invalid.",
          500,
        );
      }

      localStorage.setItem(
        API_CONFIG.ACCESS_TOKEN_KEY,
        data.access,
      );

      if (data.refresh) {
        localStorage.setItem(
          API_CONFIG.REFRESH_TOKEN_KEY,
          data.refresh,
        );
      }

      return data.access;
    })();

    refreshPromise = pendingRefresh.finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

async function request<T>(
  endpoint: string,
  method: HttpMethod = "GET",
  body?: unknown,
  options: ApiRequestOptions = {},
  hasRetriedAuth = false,
): Promise<T> {
  const {
    requiresAuth = true,
    headers = {},
    responseType = "json",
  } = options;

  const requestHeaders = new Headers(headers);

  requestHeaders.set(
    "Accept",
    responseType === "blob" ? "*/*" : "application/json",
  );

  let requestBody: BodyInit | undefined;

  if (body !== undefined) {
    if (body instanceof FormData) {
      // Let the browser set Content-Type and multipart boundary.
      requestHeaders.delete("Content-Type");
      requestBody = body;
    } else {
      requestHeaders.set("Content-Type", "application/json");
      requestBody = JSON.stringify(body);
    }
  }

  let accessTokenUsed: string | null = null;

  if (requiresAuth) {
    accessTokenUsed = localStorage.getItem(
      API_CONFIG.ACCESS_TOKEN_KEY,
    );

    if (accessTokenUsed) {
      requestHeaders.set(
        "Authorization",
        `Bearer ${accessTokenUsed}`,
      );
    }
  }

  const response = await fetch(
    `${API_CONFIG.BASE_URL}${endpoint}`,
    {
      method,
      headers: requestHeaders,
      body: requestBody,
    },
  );

  // Refresh an expired access token and retry the request once.
  if (response.status === 401 && requiresAuth && !hasRetriedAuth) {
    const latestAccessToken = localStorage.getItem(
      API_CONFIG.ACCESS_TOKEN_KEY,
    );

    // Another request may already have refreshed the token.
    if (latestAccessToken && latestAccessToken !== accessTokenUsed) {
      return request<T>(
        endpoint,
        method,
        body,
        options,
        true,
      );
    }

    try {
      await refreshAccessToken();

      return request<T>(
        endpoint,
        method,
        body,
        options,
        true,
      );
    } catch {
      // Preserve the original API response error below.
      // Invalid refresh tokens have already cleared the session.
    }
  }

  if (response.status === 204) {
    return undefined as T;
  }

  if (!response.ok) {
    const errorData = await readErrorData(response);

    throw new ApiError(
      getApiErrorMessage(
        errorData,
        `API request failed with status ${response.status}.`,
      ),
      response.status,
      errorData,
    );
  }

  if (responseType === "blob") {
    return await response.blob() as T;
  }

  const contentType = response.headers.get("content-type");

  const responseData = contentType?.includes("application/json")
    ? await response.json()
    : await response.text();

  return responseData as T;
}

export const apiClient = {
  get<T>(
    endpoint: string,
    options?: ApiRequestOptions,
  ): Promise<T> {
    return request<T>(endpoint, "GET", undefined, options);
  },

  post<T>(
    endpoint: string,
    body?: unknown,
    options?: ApiRequestOptions,
  ): Promise<T> {
    return request<T>(endpoint, "POST", body, options);
  },

  put<T>(
    endpoint: string,
    body?: unknown,
    options?: ApiRequestOptions,
  ): Promise<T> {
    return request<T>(endpoint, "PUT", body, options);
  },

  patch<T>(
    endpoint: string,
    body?: unknown,
    options?: ApiRequestOptions,
  ): Promise<T> {
    return request<T>(endpoint, "PATCH", body, options);
  },

  delete<T>(
    endpoint: string,
    options?: ApiRequestOptions,
  ): Promise<T> {
    return request<T>(endpoint, "DELETE", undefined, options);
  },

  getBlob(
    endpoint: string,
    options?: ApiRequestOptions,
  ): Promise<Blob> {
    return request<Blob>(
      endpoint,
      "GET",
      undefined,
      {
        ...options,
        responseType: "blob",
      },
    );
  },
};
