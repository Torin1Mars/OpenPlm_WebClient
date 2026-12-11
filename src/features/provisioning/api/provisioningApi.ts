
import { apiClient } from "../../../services/api/client";
import type { PaginatedResponse } from "../../../services/api/types";
import type { ProvisioningJob } from "../types/provisioning";

export async function getProvisioningJobs(): Promise<ProvisioningJob[]> {
  const response = await apiClient.get<
    ProvisioningJob[] | PaginatedResponse<ProvisioningJob>
  >("/provisioning/jobs/");

  return Array.isArray(response) ? response : response.results;
}

export async function requestProvisioning(
  companyId: number,
): Promise<ProvisioningJob> {
  return apiClient.post<ProvisioningJob>(
    `/provisioning/companies/${companyId}/jobs/`,
  );
}
