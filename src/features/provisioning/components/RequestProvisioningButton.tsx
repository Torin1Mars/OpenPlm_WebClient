
import { useState } from "react";
import { requestProvisioning } from "../api/provisioningApi";
import type { WorkspaceStatus } from "../../workspaces/types/workspace";
import "./RequestProvisioningButton.css";

interface RequestProvisioningButtonProps {
  companyId: number;
  workspaceStatus: WorkspaceStatus;
  onRequested: () => void | Promise<void>;
}

export default function RequestProvisioningButton({
  companyId,
  workspaceStatus,
  onRequested,
}: RequestProvisioningButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canRequest =
    workspaceStatus === "pending" || workspaceStatus === "failed";

  if (!canRequest) {
    return null;
  }

  async function handleRequest() {
    setLoading(true);
    setError("");

    try {
      await requestProvisioning(companyId);
      await onRequested();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not request workspace provisioning.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="provisioning-action">
      <button
        type="button"
        className="provisioning-request-button"
        onClick={handleRequest}
        disabled={loading}
      >
        {loading ? "Requesting..." : "Provision"}
      </button>

      {error && <span className="provisioning-action-error">{error}</span>}
    </div>
  );
}
