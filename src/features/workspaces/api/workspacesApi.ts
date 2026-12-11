import { apiClient } from "../../../services/api/client";
import type { PaginatedResponse } from "../../../services/api/types";
import type { Workspace } from "../types/workspace";

type WorkspaceListResponse =
  | Workspace[]
  | PaginatedResponse<Workspace>;

export async function getWorkspaces(): Promise<Workspace[]> {
  const response = await apiClient.get<WorkspaceListResponse>(
    "/workspaces/"
  );

  return Array.isArray(response)
    ? response
    : response.results;
}