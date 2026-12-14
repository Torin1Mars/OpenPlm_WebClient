
import { apiClient } from "../../../services/api/client";

import type {
  Project,
  CreateProjectPayload,
  UpdateProjectPayload,
} from "../types/project";

import type {
  PaginatedResponse,
} from "../../../services/api/types";

type ProjectListResponse =
  | Project[]
  | PaginatedResponse<Project>;

/**
 * Retrieve projects belonging to the authenticated user's companies.
 */
export async function getProjects(): Promise<Project[]> {
  const response = await apiClient.get<ProjectListResponse>(
    "/projects/"
  );

  return Array.isArray(response)
    ? response
    : response.results;
}

/**
 * Retrieve a single project.
 */
export function getProject(
  projectId: string
): Promise<Project> {
  return apiClient.get<Project>(
    `/projects/${projectId}/`
  );
}

/**
 * Create a project in an authorized workspace.
 */
export function createProject(
  payload: CreateProjectPayload
): Promise<Project> {
  return apiClient.post<Project>(
    "/projects/",
    payload
  );
}

/**
 * Partially update an existing project.
 */
export function updateProject(
  projectId: string,
  payload: UpdateProjectPayload
): Promise<Project> {
  return apiClient.patch<Project>(
    `/projects/${projectId}/`,
    payload
  );
}

/**
 * Delete a project.
 */
export function deleteProject(
  projectId: string
): Promise<void> {
  return apiClient.delete<void>(
    `/projects/${projectId}/`
  );
}
