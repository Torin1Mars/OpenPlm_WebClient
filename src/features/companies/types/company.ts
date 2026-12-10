
/**
 * Company object returned by the Django REST API.
 *
 * Matches the backend CompanySerializer.
 */
export interface Company {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

/**
 * Payload used when creating a company.
 *
 * The backend automatically assigns the creator
 * and creates an OWNER membership.
 */
export interface CreateCompanyPayload {
  name: string;
}
