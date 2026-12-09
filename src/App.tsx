
import type { ReactNode } from "react";

import {
  LayoutDashboard,
  Building2,
  Layers3,
  Puzzle,
  ClipboardList,
  Settings,
  Users,
  Bell,
  ChevronDown,
  Plus,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Activity,
} from "lucide-react";

import "./App.css";

const navigation = [
  { label: "Overview", icon: LayoutDashboard, active: true },
  { label: "Companies", icon: Building2 },
  { label: "Workspaces", icon: Layers3 },
  { label: "Modules", icon: Puzzle },
  { label: "Audit Logs", icon: ClipboardList },
];

const accountNavigation = [
  { label: "Settings", icon: Settings },
  { label: "Users", icon: Users },
];

const companies = [
  {
    name: "Acme Engineering Ltd.",
    workspaces: 3,
    date: "Dec 02, 2026",
    status: "Active",
  },
  {
    name: "TechDesign Solutions",
    workspaces: 2,
    date: "Dec 01, 2026",
    status: "Active",
  },
  {
    name: "Industrial Systems GmbH",
    workspaces: 1,
    date: "Nov 28, 2026",
    status: "Active",
  },
  {
    name: "Precision Mechanics",
    workspaces: 2,
    date: "Nov 25, 2026",
    status: "Pending",
  },
];

function App() {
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
            <div className="avatar">A</div>

            <div className="profile-info">
              <strong>Administrator</strong>
              <span>Platform Admin</span>
            </div>

            <ChevronDown size={16} />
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
                <a
                  href="#"
                  key={item.label}
                  className={`nav-item ${item.active ? "active" : ""}`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </div>

          <div className="sidebar-section">
            <span className="sidebar-heading">ACCOUNT</span>

            {accountNavigation.map((item) => {
              const Icon = item.icon;

              return (
                <a href="#" key={item.label} className="nav-item">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </a>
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
          <div className="page-header">
            <div>
              <h1>Dashboard</h1>
              <p>Overview of your OpenPLM platform.</p>
            </div>

            <button className="primary-button" type="button">
              <Plus size={17} />
              New company
            </button>
          </div>

          {/* Statistics */}
          <section className="stats-grid">
            <StatCard
              title="Companies"
              value="12"
              icon={<Building2 size={21} />}
              detail="Registered companies"
            />

            <StatCard
              title="Workspaces"
              value="18"
              icon={<Layers3 size={21} />}
              detail="Across all companies"
            />

            <StatCard
              title="Modules"
              value="36"
              icon={<Puzzle size={21} />}
              detail="Active assignments"
            />

            <StatCard
              title="Users"
              value="47"
              icon={<Users size={21} />}
              detail="Registered platform users"
            />
          </section>

          {/* Dashboard panels */}
          <section className="dashboard-grid">
            {/* Companies */}
            <div className="panel companies-panel">
              <div className="panel-header">
                <h2>Companies</h2>

                <button className="text-button" type="button">
                  View all <ArrowUpRight size={15} />
                </button>
              </div>

              <table className="company-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Workspaces</th>
                    <th>Created</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {companies.map((company) => (
                    <tr key={company.name}>
                      <td className="company-name">{company.name}</td>
                      <td>{company.workspaces}</td>
                      <td>{company.date}</td>
                      <td>
                        <span
                          className={`status-badge ${
                            company.status === "Active"
                              ? "active"
                              : "pending"
                          }`}
                        >
                          {company.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Recent activity */}
            <div className="panel activity-panel">
              <div className="panel-header">
                <h2>Recent activity</h2>
                <Activity size={19} />
              </div>

              <div className="activity-list">
                <ActivityItem
                  icon={<CheckCircle2 size={17} />}
                  title="Company registered"
                  description="Acme Engineering Ltd."
                  time="Today, 10:42"
                />

                <ActivityItem
                  icon={<Layers3 size={17} />}
                  title="Workspace created"
                  description="TechDesign Solutions"
                  time="Today, 09:18"
                />

                <ActivityItem
                  icon={<Puzzle size={17} />}
                  title="Module enabled"
                  description="3D Processing"
                  time="Yesterday, 16:35"
                />

                <ActivityItem
                  icon={<Clock3 size={17} />}
                  title="Provisioning started"
                  description="Precision Mechanics"
                  time="Yesterday, 14:20"
                />
              </div>
            </div>
          </section>

          {/* Workspace overview */}
          <section className="panel workspace-panel">
            <div className="panel-header">
              <h2>Workspace overview</h2>
            </div>

            <div className="workspace-summary">
              <WorkspaceSummary label="Total workspaces" value="18" />
              <WorkspaceSummary label="Ready" value="14" status="ready" />
              <WorkspaceSummary
                label="Provisioning"
                value="3"
                status="provisioning"
              />
              <WorkspaceSummary label="Failed" value="1" status="failed" />
            </div>
          </section>
        </main>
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

/* Activity item */

function ActivityItem({
  icon,
  title,
  description,
  time,
}: {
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
