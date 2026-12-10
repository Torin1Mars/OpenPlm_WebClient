
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

export const API_CONFIG = {
  BASE_URL: API_BASE_URL.replace(/\/+$/, ""),
  ACCESS_TOKEN_KEY: "openplm_access_token",
  REFRESH_TOKEN_KEY: "openplm_refresh_token",
} as const;
