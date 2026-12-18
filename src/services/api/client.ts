import { API_CONFIG } from "./config";
import { ApiError } from "./errors";
import type { ApiRequestOptions } from "./types";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";


async function request<T>(
  endpoint: string,
  method: HttpMethod = "GET",
  body?: unknown,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    requiresAuth = true,
    headers = {},
    responseType = "json",
  } = options;

  const requestHeaders = new Headers(headers);

  requestHeaders.set("Accept", responseType === "blob"
    ? "*/*"
    : "application/json"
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

  if (requiresAuth) {
    const accessToken = localStorage.getItem(
      API_CONFIG.ACCESS_TOKEN_KEY,
    );

    if (accessToken) {
      requestHeaders.set(
        "Authorization",
        `Bearer ${accessToken}`,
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

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type");

  // Parse errors as JSON when possible, even for blob requests.
  if (!response.ok) {
    let errorData: Record<string, unknown> | null = null;

    if (contentType?.includes("application/json")) {
      const parsed = await response.json();

      if (typeof parsed === "object" && parsed !== null) {
        errorData = parsed as Record<string, unknown>;
      }
    } else {
      await response.text();
    }

    const message =
      typeof errorData?.detail === "string"
        ? errorData.detail
        : `API request failed with status ${response.status}`;

    throw new ApiError(
      message,
      response.status,
      errorData,
    );
  }

  if (responseType === "blob") {
    return await response.blob() as T;
  }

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
