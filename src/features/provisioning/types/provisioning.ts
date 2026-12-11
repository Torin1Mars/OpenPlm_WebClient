export type ProvisioningJobStatus =
  | "queued"
  | "running"
  | "succeeded"
  | "failed"
  | "cancelled";

export interface ProvisioningJob {
  id: string;
  workspace_id: string;
  company_name: string;
  requested_by_email: string | null;
  status: ProvisioningJobStatus;
  attempts: number;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
}