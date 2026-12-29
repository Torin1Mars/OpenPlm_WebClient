
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import {
  LayoutDashboard,
  Building2,
  Layers3,
  Puzzle,
  ClipboardList,
  FolderKanban,
  Settings,
  Users,
  Bell,
  LogOut,
  Plus,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Activity,
} from "lucide-react";

import {
  Routes,
  Route,
  NavLink,
  Navigate,
  useNavigate,
} from "react-router";

import RegisterPage from "./features/auth/pages/RegisterPage";

import CompaniesPage from "./features/companies/pages/CompaniesPage";
import LoginPage from "./features/auth/pages/LoginPage";
import { useAuth } from "./features/auth/hooks/useAuth";

import { getCompanies } from "./features/companies/api/companiesApi";
import type { Company } from "./features/companies/types/company";
import { ApiError } from "./services/api/errors";

import { getWorkspaces } from "./features/workspaces/api/workspacesApi";
import type { Workspace } from "./features/workspaces/types/workspace";
import WorkspacesPage from "./features/workspaces/pages/WorkspacesPage";

import { getProvisioningJobs } from "./features/provisioning/api/provisioningApi";
import type { ProvisioningJob } from "./features/provisioning/types/provisioning";

import { getModules } from "./features/modules/api/modulesApi";
import type { Module } from "./features/modules/types/module";
import ModulesPage from "./features/modules/pages/ModulesPage";

import ProjectsPage from "./features/projects/pages/ProjectsPage";
import ProjectDetailsPage from "./features/projects/pages/ProjectDetailsPage";


import "./App.css";

const navigation = [
  { label: "Overview", path: "/", icon: LayoutDashboard, end: true },
  { label: "Companies", path: "/companies", icon: Building2 },
  { label: "Workspaces", path: "/workspaces", icon: Layers3 },
  { label: "Projects", path: "/projects", icon: FolderKanban },
  { label: "Modules", path: "/modules", icon: Puzzle },
  { label: "Audit Logs", path: "/audit", icon: ClipboardList },
];

const accountNavigation = [
  { label: "Settings", path: "/settings", icon: Settings },
  { label: "Users", path: "/users", icon: Users },
];

function App() {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <div className="auth-loading">
        <p>Loading OPENPLM...</p>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/" replace />
          ) : (
            <LoginPage />
          )
        }
      />

      <Route
        path="/register"
        element={
          isAuthenticated ? (
            <Navigate to="/" replace />
          ) : (
            <RegisterPage />
          )
        }
      />

      <Route
        path="/*"
        element={
          isAuthenticated ? (
            <AppLayout />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}

function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="topbar">
        <div className="brand">
          <img
            src="/brand/openplm-logo-dark.svg"
            alt="OPENPLM — Product Lifecycle Management"
            className="header-logo"
          />
        </div>

        <div className="topbar-right">
          <button
            className="icon-button"
            aria-label="Notifications"
            type="button"
          >
            <Bell size={19} />
            <span className="notification-dot" />
          </button>

          <div className="profile">
            <div className="avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="profile-info">
              <strong>{user?.name || "User"}</strong>
              <span>{user?.email || ""}</span>
            </div>

            <button
              className="logout-button"
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              title="Log out"
            >
              <LogOut size={17} />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Application body */}
      <div className="app-body">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-section">
            <span className="sidebar-heading">WORKSPACE</span>

            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  to={item.path}
                  key={item.label}
                  end={item.end}
                  className={({ isActive }) =>
                    `nav-item ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          <div className="sidebar-section">
            <span className="sidebar-heading">ACCOUNT</span>

            {accountNavigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  to={item.path}
                  key={item.label}
                  className={({ isActive }) =>
                    `nav-item ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          <div className="sidebar-footer">
            <div className="sidebar-version">OPENPLM Control Plane</div>
            <span>Version 1.0.0</span>
          </div>
        </aside>

        {/* Main content */}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<DashboardPage />} />

            <Route
              path="/companies"
              element={<CompaniesPage />}
            />

            <Route
              path="/workspaces"
             element={<WorkspacesPage />}
            />

            <Route
              path="/projects"
              element={<ProjectsPage />}
            />

            <Route
              path="/projects/:projectId"
              element={<ProjectDetailsPage />}
            />

            <Route
              path="/modules"
              element={<ModulesPage />}
            />

            <Route
              path="/audit"
              element={
                <PlaceholderPage
                  title="Audit Logs"
                  description="Review platform events and administrative activity."
                />
              }
            />

            <Route
              path="/settings"
              element={
                <PlaceholderPage
                  title="Settings"
                  description="Configure Control Plane platform settings."
                />
              }
            />

            <Route
              path="/users"
              element={
                <PlaceholderPage
                  title="Users"
                  description="Manage platform users and their access."
                />
              }
            />

            <Route
              path="*"
              element={
                <PlaceholderPage
                  title="Page not found"
                  description="The requested page does not exist."
                />
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}

/* Dashboard page */


function DashboardPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [jobs, setJobs] = useState<ProvisioningJob[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modules, setModules] = useState<Module[]>([]);

  useEffect(() => {
    let isActive = true;

    async function loadDashboard() {
      try {
        setIsLoading(true);
        setError(null);

        const [companyData, workspaceData, jobData, moduleData] =
          await Promise.all([
            getCompanies(),
            getWorkspaces(),
            getProvisioningJobs(),
            getModules(),
          ]);

        if (isActive) {
          setCompanies(companyData);
          setWorkspaces(workspaceData);
          setJobs(jobData);
          setModules(moduleData);
        }
      } catch (err) {
        if (isActive) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Unable to load dashboard data. Check your API connection."
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      isActive = false;
    };
  }, []);

  const countStatus = (status: Workspace["status"]) =>
    workspaces.filter((workspace) => workspace.status === status).length;

  const recentJobs = jobs.slice(0, 4);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your OpenPLM platform.</p>
        </div>

        <NavLink to="/companies" className="primary-button">
          <Plus size={17} />
          Manage companies
        </NavLink>
      </div>

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {/* Statistics */}
      <section className="stats-grid">
        <StatCard
          title="Companies"
          value={isLoading ? "..." : String(companies.length)}
          icon={<Building2 size={21} />}
          detail="Your registered companies"
        />

        <StatCard
          title="Workspaces"
          value={isLoading ? "..." : String(workspaces.length)}
          icon={<Layers3 size={21} />}
          detail="Registered workspaces"
        />

        <StatCard
          title="Ready workspaces"
          value={isLoading ? "..." : String(countStatus("ready"))}
          icon={<CheckCircle2 size={21} />}
          detail="Successfully provisioned"
        />

        <StatCard
          title="Provisioning"
          value={isLoading ? "..." : String(countStatus("provisioning"))}
          icon={<Clock3 size={21} />}
          detail="Currently provisioning"
        />

        <StatCard
          title="Available modules"
          value={isLoading ? "..." : String(modules.length)}
          icon={<Puzzle size={21} />}
          detail="Platform module catalog"
        />

      </section>

      {/* Dashboard panels */}
      <section className="dashboard-grid">

        {/* Companies */}
        <div className="panel companies-panel">
          <div className="panel-header">
            <h2>Companies</h2>

            <NavLink to="/companies" className="text-button">
              View all <ArrowUpRight size={15} />
            </NavLink>
          </div>

          {isLoading ? (
            <p className="dashboard-message">
              Loading companies...
            </p>
          ) : companies.length === 0 ? (
            <p className="dashboard-message">
              No companies have been registered yet.
            </p>
          ) : (
            <table className="company-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Created</th>
                  <th>Last updated</th>
                </tr>
              </thead>

              <tbody>
                {companies.slice(0, 4).map((company) => (
                  <tr key={company.id}>
                    <td className="company-name">
                      {company.name}
                    </td>
                    <td>{formatDate(company.created_at)}</td>
                    <td>{formatDate(company.updated_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Recent provisioning activity */}
        <div className="panel activity-panel">
          <div className="panel-header">
            <h2>Recent activity</h2>
            <Activity size={19} />
          </div>

          {isLoading ? (
            <p className="dashboard-message">
              Loading activity...
            </p>
          ) : recentJobs.length === 0 ? (
            <p className="dashboard-message">
              No provisioning activity yet.
            </p>
          ) : (
            <div className="activity-list">
              {recentJobs.map((job) => (
                <ActivityItem
                  key={job.id}
                  icon={
                    job.status === "succeeded"
                      ? <CheckCircle2 size={17} />
                      : job.status === "failed"
                        ? <Activity size={17} />
                        : <Clock3 size={17} />
                  }
                  title={`Provisioning ${job.status}`}
                  description={job.company_name}
                  time={formatDateTime(job.created_at)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Workspace overview */}
      <section className="panel workspace-panel">
        <div className="panel-header">
          <h2>Workspace overview</h2>
        </div>

        {isLoading ? (
          <p className="dashboard-message">
            Loading workspace statistics...
          </p>
        ) : (
          <div className="workspace-summary">
            <WorkspaceSummary
              label="Total workspaces"
              value={String(workspaces.length)}
            />

            <WorkspaceSummary
              label="Ready"
              value={String(countStatus("ready"))}
              status="ready"
            />

            <WorkspaceSummary
              label="Provisioning"
              value={String(countStatus("provisioning"))}
              status="provisioning"
            />

            <WorkspaceSummary
              label="Pending"
              value={String(countStatus("pending"))}
            />

            <WorkspaceSummary
              label="Failed"
              value={String(countStatus("failed"))}
              status="failed"
            />

            <WorkspaceSummary
              label="Suspended"
              value={String(countStatus("suspended"))}
            />
          </div>
        )}
      </section>
    </>
  );
}

/* Date formatting */

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatDateTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/* Placeholder pages */

function PlaceholderPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </div>
  );
}

/* Activity item */

function ActivityItem({icon, title, description, time,}: {
  icon: ReactNode;
  title: string;
  description: string;
  time: string;
}) {
  return (
    <div className="activity-item">
      <div className="activity-icon">{icon}</div>

      <div className="activity-info">
        <strong>{title}</strong>
        <span>{description}</span>
        <span>{time}</span>
      </div>
    </div>
  );
}

/* Statistics card */

function StatCard({
  title,
  value,
  detail,
  icon,
}: {
  title: string;
  value: string;
  detail: string;
  icon: ReactNode;
}) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>

      <div className="stat-info">
        <span>{title}</span>
        <strong>{value}</strong>
        <span>{detail}</span>
      </div>
    </div>
  );
}

/* Workspace summary item */

function WorkspaceSummary({
  label,
  value,
  status,
}: {
  label: string;
  value: string;
  status?: "ready" | "provisioning" | "failed";
}) {
  return (
    <div className="workspace-summary-row">
      <div className="workspace-summary-label">
        {status && <span className={`workspace-dot ${status}`} />}
        {label}
      </div>

      <strong className="workspace-summary-value">{value}</strong>
    </div>
  );
}

export default App;
