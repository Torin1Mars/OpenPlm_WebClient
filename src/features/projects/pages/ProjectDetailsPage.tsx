
import { useEffect, useState } from "react";
import type { ChangeEvent, ReactNode } from "react";

import { useNavigate, useParams } from "react-router";

import {
  ArrowLeft,
  FolderKanban,
  Building2,
  User,
  CalendarDays,
  Clock,
  AlertCircle,
  RefreshCw,
  Download,
  Trash2,
  Upload,
  FileText,
} from "lucide-react";

import {
  getProject,
  getProjectFiles,
  uploadProjectFile,
  downloadProjectFile,
  deleteProjectFile,
} from "../api/projectsApi";

import type {
  Project,
  ProjectFile,
} from "../types/project";

import {
  ApiError,
  getApiErrorMessage,
} from "../../../services/api/errors";

import "./ProjectDetailsPage.css";

function ProjectDetailsPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  // Project state
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Project files state
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [fileMessage, setFileMessage] = useState<string | null>(null);

  // Load project information
  async function loadProject() {
    if (!projectId) {
      setError("Project ID is missing.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const data = await getProject(projectId);
      setProject(data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? getApiErrorMessage(err.data)
          : err instanceof Error
            ? err.message
            : "Unable to load project."
      );
    } finally {
      setIsLoading(false);
    }
  }

  // Load project files
  async function loadFiles() {
    if (!projectId) return;

    try {
      setIsLoadingFiles(true);
      setFileError(null);

      const data = await getProjectFiles(projectId);
      setFiles(data);
    } catch (err) {
      setFileError(
        err instanceof ApiError
          ? getApiErrorMessage(err.data)
          : err instanceof Error
            ? err.message
            : "Unable to load project files."
      );
    } finally {
      setIsLoadingFiles(false);
    }
  }

  // Upload a project file
  async function handleUpload(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.currentTarget.files?.[0];
    const input = event.currentTarget;

    if (!file || !projectId) return;

    try {
      setIsUploading(true);
      setFileError(null);
      setFileMessage(null);

      await uploadProjectFile(projectId, file);

      setFileMessage(`Successfully uploaded ${file.name}.`);

      await loadFiles();
    } catch (err) {
      setFileError(
        err instanceof ApiError
          ? getApiErrorMessage(err.data)
          : err instanceof Error
            ? err.message
            : "Unable to upload file."
      );
    } finally {
      setIsUploading(false);
      input.value = "";
    }
  }

  // Download a project file
  async function handleDownload(file: ProjectFile) {
    if (!projectId) return;

    try {
      setFileError(null);
      setFileMessage(null);

      const blob = await downloadProjectFile(
        projectId,
        file.id
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = file.original_name;

      document.body.appendChild(link);
      link.click();
      link.remove();

      // Allow the browser to start the download before revoking.
      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);

      setFileMessage(`Downloading ${file.original_name}.`);
    } catch (err) {
      setFileError(
        err instanceof ApiError
          ? getApiErrorMessage(err.data)
          : err instanceof Error
            ? err.message
            : "Unable to download file."
      );
    }
  }

  // Delete a project file
  async function handleDelete(file: ProjectFile) {
    if (!projectId) return;

    const confirmed = window.confirm(
      `Delete "${file.original_name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setFileError(null);
      setFileMessage(null);

      await deleteProjectFile(projectId, file.id);

      setFiles((current) =>
        current.filter((item) => item.id !== file.id)
      );

      setFileMessage(
        `Successfully deleted ${file.original_name}.`
      );
    } catch (err) {
      setFileError(
        err instanceof ApiError
          ? getApiErrorMessage(err.data)
          : err instanceof Error
            ? err.message
            : "Unable to delete file."
      );
    }
  }

  // Load project and files when the route changes
  useEffect(() => {
    void loadProject();
    void loadFiles();
  }, [projectId]);

  // Loading state
  if (isLoading) {
    return (
      <div className="project-details-state">
        <div className="projects-spinner" />
        <span>Loading project...</span>
      </div>
    );
  }

  // Project error state
  if (error || !project) {
    return (
      <div className="project-details-page">
        <button
          type="button"
          className="projects-refresh-button"
          onClick={() => navigate("/projects")}
        >
          <ArrowLeft size={16} />
          Back to projects
        </button>

        <div className="project-details-error">
          <AlertCircle size={20} />
          <span>{error || "Project not found."}</span>

          <button
            type="button"
            onClick={() => void loadProject()}
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Main page
  return (
    <div className="project-details-page">

      {/* Back navigation */}
      <button
        type="button"
        className="projects-refresh-button"
        onClick={() => navigate("/projects")}
      >
        <ArrowLeft size={16} />
        Back to projects
      </button>

      {/* Project header */}
      <section className="project-details-header">
        <div className="project-details-title">

          <div className="project-details-icon">
            <FolderKanban size={25} />
          </div>

          <div>
            <div className="project-details-eyebrow">
              Engineering project
            </div>

            <h1>{project.name}</h1>

            <p>
              {project.description ||
                "No project description provided."}
            </p>
          </div>

        </div>

        <span className={`project-status-badge ${project.status}`}>
          {project.status === "active" ? "Active" : "Archived"}
        </span>
      </section>

      {/* Project information */}
      <section className="project-details-grid">

        <div className="panel project-information-panel">

          <div className="panel-header">
            <h2>Project information</h2>
          </div>

          <div className="project-information-list">

            <ProjectInfo
              icon={<Building2 size={18} />}
              label="Company"
              value={project.company_name}
            />

            <ProjectInfo
              icon={<User size={18} />}
              label="Created by"
              value={project.created_by_email || "—"}
            />

            <ProjectInfo
              icon={<CalendarDays size={18} />}
              label="Created"
              value={formatDate(project.created_at)}
            />

            <ProjectInfo
              icon={<Clock size={18} />}
              label="Last updated"
              value={formatDate(project.updated_at)}
            />

          </div>
        </div>

      </section>

      {/* Project files */}
      <section className="panel project-information-panel">

        <div className="panel-header">
          <div>
            <h2>Project Files</h2>
            <p>
              Upload and manage engineering files and documents.
            </p>
          </div>

          <label className="primary-button">
            <Upload size={16} />

            {isUploading ? "Uploading..." : "Upload file"}

            <input
              type="file"
              hidden
              disabled={isUploading}
              onChange={handleUpload}
            />
          </label>
        </div>

        {/* File operation feedback */}
        {fileError && (
          <div className="project-details-error">
            <AlertCircle size={18} />
            <span>{fileError}</span>
          </div>
        )}

        {fileMessage && (
          <p className="project-file-message">
            {fileMessage}
          </p>
        )}

        {/* File list */}
        {isLoadingFiles ? (

          <div className="project-details-state">
            <div className="projects-spinner" />
            <span>Loading project files...</span>
          </div>

        ) : files.length === 0 ? (

          <div className="projects-empty">
            <div className="projects-empty-icon">
              <FileText size={30} />
            </div>

            <h2>No files yet</h2>

            <p>
              Upload your first engineering file or document.
            </p>
          </div>

        ) : (

          <div className="projects-table-wrapper">

            <table className="projects-table">

              <thead>
                <tr>
                  <th>File</th>
                  <th>Type</th>
                  <th>Size</th>
                  <th>Uploaded by</th>
                  <th>Uploaded</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {files.map((file) => (

                  <tr key={file.id}>

                    <td>
                      <div className="project-name-cell">
                        <div className="project-name-icon">
                          <FileText size={17} />
                        </div>

                        <div className="project-name-info">
                          <strong>{file.original_name}</strong>
                        </div>
                      </div>
                    </td>

                    <td>
                      {file.file_type
                        ? file.file_type.toUpperCase()
                        : "—"}
                    </td>

                    <td>
                      {formatFileSize(file.file_size)}
                    </td>

                    <td>
                      {file.uploaded_by_email || "—"}
                    </td>

                    <td>
                      {formatDate(file.created_at)}
                    </td>

                    <td>
                      <div className="project-actions">

                        <button
                          type="button"
                          className="project-action-button"
                          onClick={() => void handleDownload(file)}
                          title="Download file"
                          aria-label={`Download ${file.original_name}`}
                        >
                          <Download size={16} />
                        </button>

                        <button
                          type="button"
                          className="project-action-button danger"
                          onClick={() => void handleDelete(file)}
                          title="Delete file"
                          aria-label={`Delete ${file.original_name}`}
                        >
                          <Trash2 size={16} />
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
          {files.length} {files.length === 1 ? "file" : "files"}
        </div>

      </section>

    </div>
  );
}


// Project information item
function ProjectInfo({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="project-information-item">

      <div className="project-information-icon">
        {icon}
      </div>

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>

    </div>
  );
}


// Date formatting
function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}


// File size formatting
function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";

  const units = ["B", "KB", "MB", "GB"];
  const index = Math.floor(
    Math.log(bytes) / Math.log(1024)
  );

  return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
}

export default ProjectDetailsPage;
