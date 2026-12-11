import { apiClient } from "../../../services/api/client";
import type { PaginatedResponse } from "../../../services/api/types";

import type {
  Module,
  CompanyModule,
  UpdateCompanyModulePayload,
} from "../types/module";

type ModuleListResponse =
  | Module[]
  | PaginatedResponse<Module>;

type CompanyModuleListResponse =
  | CompanyModule[]
  | PaginatedResponse<CompanyModule>;

/**
 * Retrieve modules available on the OpenPLM platform.
 */
export async function getModules(): Promise<Module[]> {
  const response = await apiClient.get<ModuleListResponse>(
    "/modules/"
  );

  return Array.isArray(response)
    ? response
    : response.results;
}

/**
 * Retrieve modules assigned to a particular company.
 */
export async function getCompanyModules(
  companyId: number
): Promise<CompanyModule[]> {
  const response = await apiClient.get<CompanyModuleListResponse>(
    `/modules/companies/${companyId}/`
  );

  return Array.isArray(response)
    ? response
    : response.results;
}

/**
 * Enable or disable a module for a company.
 */
export function updateCompanyModule(
  companyId: number,
  moduleId: number,
  payload: UpdateCompanyModulePayload
): Promise<CompanyModule> {
  return apiClient.patch<CompanyModule>(
    `/modules/companies/${companyId}/${moduleId}/`,
    payload
  );
}