export type WorkspaceStatus =
  | "pending"
  | "provisioning"
  | "ready"
  | "suspended"
  | "failed";

export interface Workspace {
  id: string;
  company: number;
  company_name: string;
  status: WorkspaceStatus;
  endpoint_url: string | null;
  provisioned_at: string | null;
  created_at: string;
  updated_at: string;
}