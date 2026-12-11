
import { useEffect, useState } from "react";
import {
  Puzzle,
  CheckCircle2,
  Power,
  RefreshCw,
  Building2,
} from "lucide-react";

import { getCompanies } from "../../companies/api/companiesApi";
import type { Company } from "../../companies/types/company";

import {
  getModules,
  getCompanyModules,
  updateCompanyModule,
} from "../api/modulesApi";

import type {
  Module,
  CompanyModule,
} from "../types/module";

import { ApiError } from "../../../services/api/errors";

import "./ModulesPage.css";

function ModulesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [assignments, setAssignments] = useState<CompanyModule[]>([]);

  const [selectedCompanyId, setSelectedCompanyId] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingAssignments, setIsLoadingAssignments] = useState(false);

  const [updatingModules, setUpdatingModules] = useState<Set<number>>(
    new Set()
  );

  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load companies and available platform modules.
  useEffect(() => {
    let isActive = true;

    async function loadInitialData() {
      try {
        setIsLoading(true);
        setError(null);

        const [companyData, moduleData] = await Promise.all([
          getCompanies(),
          getModules(),
        ]);

        if (!isActive) return;

        setCompanies(companyData);
        setModules(moduleData);

        if (companyData.length > 0) {
          setSelectedCompanyId(String(companyData[0].id));
        }
      } catch (err) {
        if (isActive) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Unable to load modules and companies."
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadInitialData();

    return () => {
      isActive = false;
    };
  }, []);

  // Load module assignments whenever the selected company changes.
  useEffect(() => {
    if (!selectedCompanyId) {
      setAssignments([]);
      return;
    }

    let isActive = true;

    async function loadAssignments() {
      try {
        setIsLoadingAssignments(true);
        setError(null);
        setSuccessMessage(null);

        const data = await getCompanyModules(
          Number(selectedCompanyId)
        );

        if (isActive) {
          setAssignments(data);
        }
      } catch (err) {
        if (isActive) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Unable to load company module assignments."
          );
        }
      } finally {
        if (isActive) {
          setIsLoadingAssignments(false);
        }
      }
    }

    void loadAssignments();

    return () => {
      isActive = false;
    };
  }, [selectedCompanyId]);

  const getAssignment = (moduleId: number) => {
    return assignments.find(
      (assignment) => assignment.module_id === moduleId
    );
  };

  const handleToggleModule = async (module: Module) => {
    const assignment = getAssignment(module.id);
    const currentlyEnabled = assignment?.is_enabled ?? false;
    const nextEnabled = !currentlyEnabled;

    setUpdatingModules((previous) => {
      const next = new Set(previous);
      next.add(module.id);
      return next;
    });

    setError(null);
    setSuccessMessage(null);

    try {
      const updatedAssignment = await updateCompanyModule(
        Number(selectedCompanyId),
        module.id,
        { is_enabled: nextEnabled }
      );

      setAssignments((previous) => {
        const existingIndex = previous.findIndex(
          (item) => item.module_id === module.id
        );

        if (existingIndex === -1) {
          return [...previous, updatedAssignment];
        }

        return previous.map((item) =>
          item.module_id === module.id
            ? updatedAssignment
            : item
        );
      });

      setSuccessMessage(
        `${module.name} has been ${
          nextEnabled ? "enabled" : "disabled"
        } for this company.`
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : `Unable to update ${module.name}.`
      );
    } finally {
      setUpdatingModules((previous) => {
        const next = new Set(previous);
        next.delete(module.id);
        return next;
      });
    }
  };

  const enabledCount = assignments.filter(
    (assignment) => assignment.is_enabled
  ).length;

  if (isLoading) {
    return (
      <div className="modules-loading">
        Loading modules...
      </div>
    );
  }

  return (
    <div className="modules-page">
      <div className="page-header">
        <div>
          <h1>Modules</h1>
          <p>
            Manage available modules and their company assignments.
          </p>
        </div>
      </div>

      {error && (
        <div className="modules-alert modules-alert-error">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="modules-alert modules-alert-success">
          <CheckCircle2 size={17} />
          {successMessage}
        </div>
      )}

      {companies.length === 0 ? (
        <div className="modules-empty">
          <Building2 size={32} />
          <h2>No companies found</h2>
          <p>
            Register a company before managing its module assignments.
          </p>
        </div>
      ) : (
        <>
          {/* Company selector */}
          <section className="modules-toolbar">
            <div className="modules-company-selector">
              <Building2 size={19} />

              <label htmlFor="module-company">
                Company
              </label>

              <select
                id="module-company"
                value={selectedCompanyId}
                onChange={(event) =>
                  setSelectedCompanyId(event.target.value)
                }
              >
                {companies.map((company) => (
                  <option
                    key={company.id}
                    value={String(company.id)}
                  >
                    {company.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="modules-summary">
              <span>
                {modules.length} available modules
              </span>

              <span>
                {enabledCount} enabled
              </span>

              <button
                type="button"
                className="modules-refresh-button"
                onClick={() => {
                  setSelectedCompanyId((current) => current);
                  window.location.reload();
                }}
                title="Refresh module data"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>
          </section>

          {/* Module catalog */}
          {isLoadingAssignments ? (
            <div className="modules-loading">
              Loading company assignments...
            </div>
          ) : modules.length === 0 ? (
            <div className="modules-empty">
              <Puzzle size={32} />
              <h2>No modules available</h2>
              <p>
                There are currently no available modules in the platform catalog.
              </p>
            </div>
          ) : (
            <section className="modules-grid">
              {modules.map((module) => {
                const assignment = getAssignment(module.id);
                const isEnabled = assignment?.is_enabled ?? false;
                const isUpdating = updatingModules.has(module.id);

                return (
                  <article
                    className="module-card"
                    key={module.id}
                  >
                    <div className="module-card-header">
                      <div className="module-icon">
                        <Puzzle size={22} />
                      </div>

                      <span
                        className={`module-status ${
                          isEnabled ? "enabled" : "disabled"
                        }`}
                      >
                        {isEnabled ? "Enabled" : "Disabled"}
                      </span>
                    </div>

                    <div className="module-card-content">
                      <h2>{module.name}</h2>

                      <p className="module-description">
                        {module.description ||
                          "No description provided."}
                      </p>

                      <div className="module-meta">
                        <span>Key: {module.key}</span>
                        <span>Version: {module.version}</span>
                      </div>
                    </div>

                    <div className="module-card-footer">
                      <span>
                        {isEnabled
                          ? "Assigned to company"
                          : "Not enabled for company"}
                      </span>

                      <button
                        type="button"
                        className={`module-toggle-button ${
                          isEnabled ? "disable" : "enable"
                        }`}
                        disabled={isUpdating || isLoadingAssignments}
                        onClick={() =>
                          void handleToggleModule(module)
                        }
                      >
                        {isUpdating ? (
                          <>
                            <RefreshCw size={15} />
                            Updating...
                          </>
                        ) : (
                          <>
                            <Power size={15} />
                            {isEnabled ? "Disable" : "Enable"}
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          )}
        </>
      )}
    </div>
  );
}

export default ModulesPage;
