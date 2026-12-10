
import type { ApiErrorResponse } from "./types";

export class ApiError extends Error {
  status: number;
  data: ApiErrorResponse | null;

  constructor(
    message: string,
    status: number,
    data: ApiErrorResponse | null = null,
  ) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

/**
 * Extracts a readable message from a Django REST Framework error.
 */
export function getApiErrorMessage(
  data: ApiErrorResponse | null,
  fallback = "Something went wrong. Please try again.",
): string {
  if (!data) {
    return fallback;
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  if (typeof data.message === "string") {
    return data.message;
  }

  if (data.errors) {
    const firstError = Object.values(data.errors)[0];

    if (Array.isArray(firstError)) {
      return firstError[0] ?? fallback;
    }

    if (typeof firstError === "string") {
      return firstError;
    }
  }

  return fallback;
}
