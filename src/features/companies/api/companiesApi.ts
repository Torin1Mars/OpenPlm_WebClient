
import { apiClient } from "../../../services/api/client";

import type {
  Company,
  CreateCompanyPayload,
} from "../types/company";

import type {
  PaginatedResponse,
} from "../../../services/api/types";

type CompanyListResponse =
  | Company[]
  | PaginatedResponse<Company>;

/**
 * Retrieve companies belonging to the authenticated user.
 *
 * Supports both standard DRF list responses and
 * paginated DRF responses.
 */
export async function getCompanies(): Promise<Company[]> {
  const response = await apiClient.get<CompanyListResponse>(
    "/companies/",
  );

  if (Array.isArray(response)) {
    return response;
  }

  return response.results;
}

/**
 * Create a new company.
 *
 * The backend automatically:
 * - Assigns the authenticated user as creator.
 * - Creates an OWNER membership.
 * - Records the audit event.
 */
export function createCompany(
  payload: CreateCompanyPayload,
): Promise<Company> {
  return apiClient.post<Company>(
    "/companies/",
    payload,
  );
}
