/**
 * Standard Django REST Framework validation error.
 */
export type ApiValidationErrors = Record<
  string,
  string[] | string
>;

/**
 * Common API error response.
 */
export interface ApiErrorResponse {
  detail?: string;
  message?: string;
  errors?: ApiValidationErrors;
  [key: string]: unknown;
}

export interface ApiRequestOptions {
  requiresAuth?: boolean;
  headers?: HeadersInit;
  responseType?: "json" | "blob";
}

/**
 * Generic paginated response.
 *
 * Supports Django REST Framework pagination
 * if enabled on the backend.
 */
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

/**
 * Generic API request options.
 */
export interface ApiRequestOptions {
  requiresAuth?: boolean;
  headers?: HeadersInit;
}
