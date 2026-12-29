
import type {
  ApiErrorResponse,
  ApiValidationErrors,
} from "./types";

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
 * Recursively extracts the first readable validation message.
 */
function findFirstMessage(value: unknown): string | null {
  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const message = findFirstMessage(item);

      if (message) {
        return message;
      }
    }

    return null;
  }

  if (typeof value === "object" && value !== null) {
    for (const item of Object.values(value)) {
      const message = findFirstMessage(item);

      if (message) {
        return message;
      }
    }
  }

  return null;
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

  // Supports APIs returning errors inside an "errors" property.
  if (data.errors) {
    return findFirstMessage(data.errors) ?? fallback;
  }

  // Supports standard DRF validation responses:
  // { "name": ["This field is required."] }
  const validationFields = Object.fromEntries(
    Object.entries(data).filter(
      ([key]) =>
        !["detail", "message", "errors"].includes(key),
    ),
  );

  return findFirstMessage(validationFields) ?? fallback;
}

/**
 * Extracts field-level validation errors.
 *
 * Useful for displaying errors beside individual form fields.
 */
export function getApiFieldErrors(
  data: ApiErrorResponse | null,
): ApiValidationErrors | null {
  if (!data) {
    return null;
  }

  if (data.errors) {
    return data.errors;
  }

  const fields = Object.fromEntries(
    Object.entries(data).filter(
      ([key]) =>
        !["detail", "message", "errors"].includes(key),
    ),
  );

  return Object.keys(fields).length > 0
    ? fields as ApiValidationErrors
    : null;
}
