
export type ProjectStatus = "active" | "archived";

/**
 * Project returned by the Django REST API.
 *
 * Matches the backend ProjectSerializer.
 */
export interface Project {
  id: string;
  workspace: string;
  company_name: string;
  name: string;
  description: string;
  status: ProjectStatus;
  created_by: number;
  created_by_email: string;
  created_at: string;
  updated_at: string;
}

/**
 * Payload used when creating a project.
 */
export interface CreateProjectPayload {
  workspace: string;
  name: string;
  description?: string;
}

/**
 * Payload used when updating a project.
 *
 * Workspace cannot be changed after creation.
 */
export interface UpdateProjectPayload {
  name?: string;
  description?: string;
  status?: ProjectStatus;
}
