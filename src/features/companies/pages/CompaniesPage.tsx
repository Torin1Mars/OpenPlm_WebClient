
import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Plus,
  Search,
  RefreshCw,
  CalendarDays,
  AlertCircle,
} from "lucide-react";

import { getCompanies } from "../api/companiesApi";
import type { Company } from "../types/company";

import { ApiError } from "../../../services/api/errors";
import { getApiErrorMessage } from "../../../services/api/errors";

import "./CompaniesPage.css";

function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <div className="companies-page">
      <div className="companies-page-header">
        <div>
          <h1>Companies</h1>
          <p>
            Manage registered companies and their OpenPLM workspaces.
          </p>
        </div>

        <button className="primary-button" type="button">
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
              ? "Companies registered in your account will appear here."
              : "Try another search term."}
          </p>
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
    </div>
  );
}

export default CompaniesPage;
