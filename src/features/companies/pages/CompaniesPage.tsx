
import {
  Building2,
  Plus,
  Search,
  RefreshCw,
  CalendarDays,
  AlertCircle,
  X,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import {
  getCompanies,
  createCompany,
} from "../api/companiesApi";

import type { Company } from "../types/company";

import {
  ApiError,
  getApiErrorMessage,
} from "../../../services/api/errors";

import "./CompaniesPage.css";

function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create company dialog state
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  async function loadCompanies() {
    setLoading(true);
    setError(null);

    try {
      const data = await getCompanies();
      setCompanies(data);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(getApiErrorMessage(err.data));
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to load companies.");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCompanies();
  }, []);

  const filteredCompanies = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) {
      return companies;
    }

    return companies.filter((company) =>
      company.name.toLowerCase().includes(query),
    );
  }, [companies, searchQuery]);

  function formatDate(date: string): string {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return new Intl.DateTimeFormat("en", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(parsedDate);
  }

  function openCreateDialog() {
    setCompanyName("");
    setCreateError(null);
    setIsCreateDialogOpen(true);
  }

  function closeCreateDialog() {
    if (isCreating) return;

    setIsCreateDialogOpen(false);
    setCompanyName("");
    setCreateError(null);
  }

  async function handleCreateCompany(
    event: FormEvent<HTMLFormElement>)
    {
    event.preventDefault();

    const normalizedName = companyName.trim();

    if (!normalizedName) {
      setCreateError("Please enter a company name.");
      return;
    }

    try {
      setIsCreating(true);
      setCreateError(null);

      await createCompany({
        name: normalizedName,
      });

      setIsCreateDialogOpen(false);
      setCompanyName("");

      // Refresh the company list after successful creation.
      await loadCompanies();
    } catch (err) {
      if (err instanceof ApiError) {
        setCreateError(getApiErrorMessage(err.data));
      } else if (err instanceof Error) {
        setCreateError(err.message);
      } else {
        setCreateError("Unable to create company.");
      }
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="companies-page">
      <div className="companies-page-header">
        <div>
          <h1>Companies</h1>
          <p>
            Manage registered companies and their OpenPLM workspaces.
          </p>
        </div>

        <button
          className="primary-button"
          type="button"
          onClick={openCreateDialog}
        >
          <Plus size={17} />
          New company
        </button>
      </div>

      <section className="companies-toolbar">
        <div className="companies-search">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search companies..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            aria-label="Search companies"
          />
        </div>

        <button
          className="companies-refresh-button"
          type="button"
          onClick={() => void loadCompanies()}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      {loading ? (
        <div className="companies-state">
          <div className="companies-spinner" />
          <span>Loading companies...</span>
        </div>
      ) : error ? (
        <div className="companies-state companies-error">
          <AlertCircle size={28} />
          <h3>Unable to load companies</h3>
          <p>{error}</p>

          <button
            className="primary-button"
            type="button"
            onClick={() => void loadCompanies()}
          >
            Try again
          </button>
        </div>
      ) : filteredCompanies.length === 0 ? (
        <div className="companies-state">
          <div className="companies-empty-icon">
            <Building2 size={30} />
          </div>

          <h3>
            {companies.length === 0
              ? "No companies yet"
              : "No matching companies"}
          </h3>

          <p>
            {companies.length === 0
              ? "Create your first company to get started with OpenPLM."
              : "Try another search term."}
          </p>

          {companies.length === 0 && (
            <button
              className="primary-button"
              type="button"
              onClick={openCreateDialog}
            >
              <Plus size={17} />
              Create company
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="companies-result-count">
            Showing {filteredCompanies.length} of {companies.length} companies
          </div>

          <section className="panel companies-list-panel">
            <div className="companies-table-wrapper">
              <table className="company-table companies-management-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Company ID</th>
                    <th>Created</th>
                    <th>Last updated</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCompanies.map((company) => (
                    <tr key={company.id}>
                      <td>
                        <div className="companies-name-cell">
                          <div className="companies-name-icon">
                            <Building2 size={18} />
                          </div>

                          <span className="company-name">
                            {company.name}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span className="companies-id">
                          {company.id}
                        </span>
                      </td>

                      <td>
                        <span className="companies-date">
                          <CalendarDays size={14} />
                          {formatDate(company.created_at)}
                        </span>
                      </td>

                      <td>{formatDate(company.updated_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* Create Company Dialog */}
      {isCreateDialogOpen && (
        <div
          className="company-dialog-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeCreateDialog();
            }
          }}
        >
          <div
            className="company-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-company-title"
          >
            <div className="company-dialog-header">
              <div>
                <h2 id="create-company-title">Create company</h2>
                <p>
                  Register a new company in your OpenPLM account.
                </p>
              </div>

              <button
                type="button"
                className="company-dialog-close"
                onClick={closeCreateDialog}
                disabled={isCreating}
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateCompany}>
              <div className="company-dialog-body">
                <label htmlFor="company-name">
                  Company name
                </label>

                <input
                  id="company-name"
                  type="text"
                  value={companyName}
                  onChange={(event) => setCompanyName(event.target.value)}
                  placeholder="e.g. Beta Engineering Ltd."
                  maxLength={255}
                  autoFocus
                  required
                  disabled={isCreating}
                />

                {createError && (
                  <div className="company-dialog-error">
                    <AlertCircle size={16} />
                    <span>{createError}</span>
                  </div>
                )}

                <p className="company-dialog-hint">
                  You will automatically become the owner of this company.
                  Its workspace will be created automatically.
                </p>
              </div>

              <div className="company-dialog-footer">
                <button
                  type="button"
                  className="company-dialog-cancel"
                  onClick={closeCreateDialog}
                  disabled={isCreating}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={isCreating || !companyName.trim()}
                >
                  {isCreating ? (
                    "Creating..."
                  ) : (
                    <>
                      <Plus size={16} />
                      Create company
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

export default CompaniesPage;
