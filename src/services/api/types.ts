
/**
 * Django REST Framework validation errors.
 *
 * Supports ordinary field errors and nested serializer errors.
 */
export interface ApiValidationErrors {
  [field: string]:
    | string
    | string[]
    | ApiValidationErrors
    | ApiValidationErrors[];
}

/**
 * Common API error response.
 */
export interface ApiErrorResponse {
  detail?: string;
  message?: string;
  errors?: ApiValidationErrors;
  [key: string]: unknown;
}

/**
 * Options for API requests.
 */
export interface ApiRequestOptions {
  requiresAuth?: boolean;
  headers?: HeadersInit;
  responseType?: "json" | "blob";
}

/**
 * Generic paginated response.
 *
 * Supports Django REST Framework pagination.
 */
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
