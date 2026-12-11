
import { useEffect, useMemo, useState } from "react";
import {
  Layers3,
  RefreshCw,
  Search,
  ExternalLink,
  Building2,
} from "lucide-react";

import { getWorkspaces } from "../api/workspacesApi";
import type { Workspace, WorkspaceStatus } from "../types/workspace";

import RequestProvisioningButton from "../../provisioning/components/RequestProvisioningButton";

import { ApiError } from "../../../services/api/errors";

import "./WorkspacesPage.css";

function WorkspacesPage() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  async function loadWorkspaces() {
    try {
      setIsLoading(true);
      setError(null);

      const data = await getWorkspaces();
      setWorkspaces(data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to load workspaces."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadWorkspaces();
  }, []);

  const filteredWorkspaces = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return workspaces.filter((workspace) => {
      const matchesSearch =
        !normalizedSearch ||
        workspace.company_name.toLowerCase().includes(normalizedSearch) ||
        workspace.id.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "all" ||
        workspace.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [workspaces, search, statusFilter]);

  const countStatus = (status: WorkspaceStatus) =>
    workspaces.filter((workspace) => workspace.status === status).length;

  return (
    <div className="workspaces-page">
      <div className="page-header">
        <div>
          <h1>Workspaces</h1>
          <p>Monitor and manage company workspaces.</p>
        </div>

        <button
          type="button"
          className="workspace-refresh-button"
          onClick={() => void loadWorkspaces()}
          disabled={isLoading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="workspaces-error">
          {error}
        </div>
      )}

      {/* Workspace statistics */}
      <section className="workspace-stats">
        <div className="workspace-stat-card">
          <span>Total workspaces</span>
          <strong>{isLoading ? "..." : workspaces.length}</strong>
        </div>

        <div className="workspace-stat-card">
          <span>Ready</span>
          <strong>{isLoading ? "..." : countStatus("ready")}</strong>
        </div>

        <div className="workspace-stat-card">
          <span>Provisioning</span>
          <strong>{isLoading ? "..." : countStatus("provisioning")}</strong>
        </div>

        <div className="workspace-stat-card">
          <span>Pending</span>
          <strong>{isLoading ? "..." : countStatus("pending")}</strong>
        </div>

        <div className="workspace-stat-card">
          <span>Failed</span>
          <strong>{isLoading ? "..." : countStatus("failed")}</strong>
        </div>
      </section>

      {/* Workspace list */}
      <section className="panel workspaces-panel">
        <div className="workspaces-toolbar">
          <div className="workspaces-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search company or workspace ID..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="workspace-status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by workspace status"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="provisioning">Provisioning</option>
            <option value="ready">Ready</option>
            <option value="suspended">Suspended</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        {isLoading ? (
          <div className="workspaces-empty">
            Loading workspaces...
          </div>
        ) : filteredWorkspaces.length === 0 ? (
          <div className="workspaces-empty">
            <Layers3 size={30} />
            <h2>No workspaces found</h2>
            <p>
              {workspaces.length === 0
                ? "Your companies do not have any workspaces yet."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          <div className="workspaces-table-wrapper">
            <table className="workspaces-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Workspace ID</th>
                  <th>Status</th>
                  <th>Endpoint</th>
                  <th>Provisioned</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredWorkspaces.map((workspace) => (
                  <tr key={workspace.id}>
                    <td>
                      <div className="workspace-company-cell">
                        <Building2 size={17} />
                        <strong>{workspace.company_name}</strong>
                      </div>
                    </td>

                    <td className="workspace-id">
                      {workspace.id}
                    </td>

                    <td>
                      <WorkspaceStatusBadge status={workspace.status} />
                    </td>

                    <td>
                      {workspace.endpoint_url ? (
                        <a
                          href={workspace.endpoint_url}
                          target="_blank"
                          rel="noreferrer"
                          className="workspace-endpoint"
                        >
                          Open endpoint
                          <ExternalLink size={13} />
                        </a>
                      ) : (
                        <span className="workspace-muted">
                          Not available
                        </span>
                      )}
                    </td>

                    <td>
                      {formatWorkspaceDate(workspace.provisioned_at)}
                    </td>

                    <td>
                      {formatWorkspaceDate(workspace.created_at)}
                    </td>

                    <td>
                      <RequestProvisioningButton
                        companyId={workspace.company}
                        workspaceStatus={workspace.status}
                        onRequested={loadWorkspaces}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="workspaces-table-footer">
          Showing {filteredWorkspaces.length} of {workspaces.length} workspaces
        </div>
      </section>
    </div>
  );
}

function WorkspaceStatusBadge({
  status,
}: {
  status: WorkspaceStatus;
}) {
  const labels: Record<WorkspaceStatus, string> = {
    pending: "Pending",
    provisioning: "Provisioning",
    ready: "Ready",
    suspended: "Suspended",
    failed: "Failed",
  };

  return (
    <span className={`workspace-status-badge ${status}`}>
      {labels[status]}
    </span>
  );
}

function formatWorkspaceDate(value: string | null): string {
  if (!value) return "—";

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

export default WorkspacesPage;
