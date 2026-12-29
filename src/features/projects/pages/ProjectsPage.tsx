
import { useEffect, useMemo, useState } from "react";
import {
  FolderKanban,
  Plus,
  RefreshCw,
  Search,
  Building2,
  CalendarDays,
  AlertCircle,
  X,
} from "lucide-react";

import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../api/projectsApi";

import type { FormEvent } from "react";
import { useNavigate } from "react-router";

import type {
  Project,
  ProjectStatus,
} from "../types/project";

import { getWorkspaces } from "../../workspaces/api/workspacesApi";
import type { Workspace } from "../../workspaces/types/workspace";

import { ApiError, getApiErrorMessage } from "../../../services/api/errors";

import "./ProjectsPage.css";

function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedWorkspace, setSelectedWorkspace] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [actionError, setActionError] = useState<string | null>(null);
  const [processingProjectId, setProcessingProjectId] = useState<string | null>(null);

  const navigate = useNavigate();

  async function loadData() {
    try {
      setIsLoading(true);
      setError(null);

      const [projectData, workspaceData] = await Promise.all([
        getProjects(),
        getWorkspaces(),
      ]);

      setProjects(projectData);
      setWorkspaces(workspaceData);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? getApiErrorMessage(err.data)
          : err instanceof Error
            ? err.message
            : "Unable to load projects."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  const readyWorkspaces = useMemo(
    () => workspaces.filter((workspace) => workspace.status === "ready"),
    [workspaces]
  );

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesSearch =
        !query ||
        project.name.toLowerCase().includes(query) ||
        project.company_name.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || project.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  const activeCount = projects.filter(
    (project) => project.status === "active"
  ).length;

  const archivedCount = projects.filter(
    (project) => project.status === "archived"
  ).length;

  function openCreateDialog() {
    setProjectName("");
    setDescription("");
    setSelectedWorkspace(readyWorkspaces[0]?.id ?? "");
    setCreateError(null);
    setIsDialogOpen(true);
  }

  function closeCreateDialog() {
    if (isCreating) return;

    setIsDialogOpen(false);
    setCreateError(null);
  }

  async function handleCreateProject(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!projectName.trim()) {
      setCreateError("Please enter a project name");
      return;
    }

    if (projects.some((project) => project.name.toLowerCase() === projectName.trim().toLowerCase())) {
      setCreateError("Error, we already have project with this name");
      return;
    }

    if (!selectedWorkspace) {
      setCreateError("Please select a workspace");
      return;
    }

    try {
      setIsCreating(true);
      setCreateError(null);

      await createProject({
        workspace: selectedWorkspace,
        name: projectName.trim(),
        description: description.trim(),
      });

      setIsDialogOpen(false);
      await loadData();
    } catch (err) {
      setCreateError(
        err instanceof ApiError
          ? getApiErrorMessage(err.data)
          : err instanceof Error
            ? err.message
            : "Unable to create project."
      );
    } finally {
      setIsCreating(false);
    }
  }

  async function handleStatusChange(project: Project) {
    const nextStatus: ProjectStatus =
      project.status === "active" ? "archived" : "active";

    try {
      setProcessingProjectId(project.id);
      setActionError(null);

      const updated = await updateProject(project.id, {
        status: nextStatus,
      });

      setProjects((current) =>
        current.map((item) => item.id === updated.id ? updated : item)
      );
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? getApiErrorMessage(err.data)
          : err instanceof Error
            ? err.message
            : "Unable to update project."
      );
    } finally {
      setProcessingProjectId(null);
    }
  }

  async function handleDeleteProject(project: Project) {
    const confirmed = window.confirm(
      `Delete project "${project.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setProcessingProjectId(project.id);
      setActionError(null);

      await deleteProject(project.id);

      setProjects((current) =>
        current.filter((item) => item.id !== project.id)
      );
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? getApiErrorMessage(err.data)
          : err instanceof Error
            ? err.message
            : "Unable to delete project."
      );
    } finally {
      setProcessingProjectId(null);
    }
  }

  return (
    <div className="projects-page">
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p>Manage engineering projects across your company workspaces.</p>
        </div>

        <div className="projects-header-actions">
          <button
            type="button"
            className="projects-refresh-button"
            onClick={() => void loadData()}
            disabled={isLoading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            type="button"
            className="primary-button"
            onClick={openCreateDialog}
            disabled={readyWorkspaces.length === 0}
          >
            <Plus size={17} />
            New project
          </button>
        </div>
      </div>

      {error && (
        <div className="projects-error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {actionError && (
        <div className="projects-error">
          <AlertCircle size={17} />
          {actionError}
        </div>
      )}

      <section className="projects-stats">
        <div className="projects-stat-card">
          <span>Total projects</span>
          <strong>{isLoading ? "..." : projects.length}</strong>
        </div>

        <div className="projects-stat-card">
          <span>Active</span>
          <strong>{isLoading ? "..." : activeCount}</strong>
        </div>

        <div className="projects-stat-card">
          <span>Archived</span>
          <strong>{isLoading ? "..." : archivedCount}</strong>
        </div>
      </section>

      <section className="panel projects-panel">
        <div className="projects-toolbar">
          <div className="projects-search">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search projects or companies..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search projects"
            />
          </div>

          <select
            className="projects-status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter projects by status"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {isLoading ? (
          <div className="projects-empty">
            <div className="projects-spinner" />
            <span>Loading projects...</span>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="projects-empty">
            <div className="projects-empty-icon">
              <FolderKanban size={30} />
            </div>

            <h2>
              {projects.length === 0
                ? "No projects yet"
                : "No matching projects"}
            </h2>

            <p>
              {projects.length === 0
                ? readyWorkspaces.length > 0
                  ? "Create your first engineering project."
                  : "You need a ready workspace before creating a project."
                : "Try changing your search or status filter."}
            </p>

            {projects.length === 0 && readyWorkspaces.length > 0 && (
              <button
                type="button"
                className="primary-button"
                onClick={openCreateDialog}
              >
                <Plus size={17} />
                Create project
              </button>
            )}
          </div>
        ) : (
          <div className="projects-table-wrapper">
            <table className="projects-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Created by</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProjects.map((project) => (
                  <tr key={project.id}>
                    <td>
                      <div className="project-name-cell">
                        <div className="project-name-icon">
                          <FolderKanban size={17} />
                        </div>

                        <div className="project-name-info">
                          <button
                            type="button"
                            className="project-name-link"
                            onClick={() => navigate(`/projects/${project.id}`)}>
                            {project.name}
                          </button>

                          {project.description && (
                            <span>{project.description}</span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="project-company-cell">
                        <Building2 size={15} />
                        {project.company_name}
                      </div>
                    </td>

                    <td>
                      <ProjectStatusBadge status={project.status} />
                    </td>

                    <td>{project.created_by_email || "—"}</td>

                    <td>
                      <span className="project-date">
                        <CalendarDays size={14} />
                        {formatProjectDate(project.created_at)}
                      </span>
                    </td>

                    <td>
                      <div className="project-actions">
                        <button
                          type="button"
                          className="project-action-button"
                          onClick={() => void handleStatusChange(project)}
                          disabled={processingProjectId === project.id}
                        >
                          {project.status === "active" ? "Archive" : "Restore"}
                        </button>

                        <button
                          type="button"
                          className="project-action-button danger"
                          onClick={() => void handleDeleteProject(project)}
                          disabled={processingProjectId === project.id}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="projects-table-footer">
          Showing {filteredProjects.length} of {projects.length} projects
        </div>
      </section>

      {isDialogOpen && (
        <div
          className="project-dialog-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeCreateDialog();
            }
          }}
        >
          <div
            className="project-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-project-title"
          >
            <div className="project-dialog-header">
              <div>
                <h2 id="create-project-title">Create project</h2>
                <p>Create a new engineering project in a company workspace.</p>
              </div>

              <button
                type="button"
                className="project-dialog-close"
                onClick={closeCreateDialog}
                disabled={isCreating}
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateProject}>
              <div className="project-dialog-body">
                <label htmlFor="project-name">Project name</label>
                <input
                  id="project-name"
                  type="text"
                  value={projectName}
                  onChange={(event) => setProjectName(event.target.value)}
                  placeholder="e.g. Hydraulic Press Development"
                  maxLength={255}
                  autoFocus
                  required
                  disabled={isCreating}
                />

                <label htmlFor="project-workspace">Workspace</label>
                <select
                  id="project-workspace"
                  value={selectedWorkspace}
                  onChange={(event) => setSelectedWorkspace(event.target.value)}
                  required
                  disabled={isCreating}
                >
                  <option value="">Select a workspace</option>

                  {readyWorkspaces.map((workspace) => (
                    <option key={workspace.id} value={workspace.id}>
                      {workspace.company_name}
                    </option>
                  ))}
                </select>

                <label htmlFor="project-description">Description</label>
                <textarea
                  id="project-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe the project..."
                  rows={4}
                  disabled={isCreating}
                />

                {createError && (
                  <div className="project-dialog-error">
                    <AlertCircle size={16} />
                    <span>{createError}</span>
                  </div>
                )}

                <p className="project-dialog-hint">
                  You will automatically become the project creator.
                  Project access follows the selected company's membership.
                </p>
              </div>

              <div className="project-dialog-footer">
                <button
                  type="button"
                  className="project-dialog-cancel"
                  onClick={closeCreateDialog}
                  disabled={isCreating}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={
                    isCreating ||
                    !projectName.trim() ||
                    !selectedWorkspace
                  }
                >
                  {isCreating ? "Creating..." : (
                    <>
                      <Plus size={16} />
                      Create project
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const labels: Record<ProjectStatus, string> = {
    active: "Active",
    archived: "Archived",
  };

  return (
    <span className={`project-status-badge ${status}`}>
      {labels[status]}
    </span>
  );
}

function formatProjectDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export default ProjectsPage;
