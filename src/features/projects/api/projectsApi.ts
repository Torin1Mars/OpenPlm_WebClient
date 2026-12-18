
import { apiClient } from "../../../services/api/client";

import type {
  Project,
  CreateProjectPayload,
  UpdateProjectPayload,
} from "../types/project";

import type { ProjectFile } from "../types/project";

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

type ProjectFileListResponse =
  | ProjectFile[]
  | PaginatedResponse<ProjectFile>;

/**
 * Retrieve files belonging to a project.
 */
export async function getProjectFiles(
  projectId: string,
): Promise<ProjectFile[]> {
  const response = await apiClient.get<ProjectFileListResponse>(
    `/projects/${projectId}/files/`,
  );

  return Array.isArray(response)
    ? response
    : response.results;
}

/**
 * Upload a file to a project.
 */
export function uploadProjectFile(
  projectId: string,
  file: File,
): Promise<ProjectFile> {
  const formData = new FormData();

  formData.append("file", file);

  return apiClient.post<ProjectFile>(
    `/projects/${projectId}/files/`,
    formData,
  );
}

/**
 * Download a project file through the authenticated API.
 */
export function downloadProjectFile(
  projectId: string,
  fileId: string,
): Promise<Blob> {
  return apiClient.getBlob(
    `/projects/${projectId}/files/${fileId}/download/`,
  );
}

/**
 * Delete a project file.
 */
export function deleteProjectFile(
  projectId: string,
  fileId: string,
): Promise<void> {
  return apiClient.delete<void>(
    `/projects/${projectId}/files/${fileId}/`,
  );
}
