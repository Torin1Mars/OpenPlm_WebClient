export interface Module {
  id: number;
  key: string;
  name: string;
  description: string;
  version: string;
}

export interface CompanyModule {
  id: number;
  module_id: number;
  module_key: string;
  module_name: string;
  module_version: string;
  is_enabled: boolean;
  enabled_at: string | null;
  enabled_by_email: string | null;
}

export interface UpdateCompanyModulePayload {
  is_enabled: boolean;
}