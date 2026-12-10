
import { apiClient } from "../../../services/api/client";
import { API_CONFIG } from "../../../services/api/config";

import type {
  AuthTokens,
  AuthUser,
  LoginCredentials,
  RefreshTokenPayload,
  RefreshTokenResponse,
  LogoutPayload,
  RegisterPayload,
  RegisterResponse,
} from "../types/auth";

/**
 * Save JWT tokens in localStorage.
 */
export function saveTokens(tokens: AuthTokens): void {
  localStorage.setItem(
    API_CONFIG.ACCESS_TOKEN_KEY,
    tokens.access,
  );

  localStorage.setItem(
    API_CONFIG.REFRESH_TOKEN_KEY,
    tokens.refresh,
  );
}

/**
 * Remove locally stored JWT tokens.
 */
export function clearTokens(): void {
  localStorage.removeItem(API_CONFIG.ACCESS_TOKEN_KEY);
  localStorage.removeItem(API_CONFIG.REFRESH_TOKEN_KEY);
}

/**
 * Authenticate user and obtain JWT tokens.
 */
export async function login(
  credentials: LoginCredentials,
): Promise<AuthTokens> {
  const tokens = await apiClient.post<AuthTokens>(
    "/accounts/login/",
    credentials,
    { requiresAuth: false },
  );

  saveTokens(tokens);

  return tokens;
}

/**
 * Obtain a new access token.
 */
export async function refreshToken(): Promise<RefreshTokenResponse> {
  const refresh = localStorage.getItem(
    API_CONFIG.REFRESH_TOKEN_KEY,
  );

  if (!refresh) {
    throw new Error("Refresh token is not available.");
  }

  const response = await apiClient.post<RefreshTokenResponse>(
    "/accounts/token/refresh/",
    { refresh } satisfies RefreshTokenPayload,
    { requiresAuth: false },
  );

  localStorage.setItem(
    API_CONFIG.ACCESS_TOKEN_KEY,
    response.access,
  );

  if (response.refresh) {
    localStorage.setItem(
      API_CONFIG.REFRESH_TOKEN_KEY,
      response.refresh,
    );
  }

  return response;
}

/**
 * Retrieve the currently authenticated user.
 */
export function getCurrentUser(): Promise<AuthUser> {
  return apiClient.get<AuthUser>("/accounts/me/");
}

/**
 * Logout and blacklist the refresh token on Django.
 */
export async function logout(): Promise<void> {
  const refresh = localStorage.getItem(
    API_CONFIG.REFRESH_TOKEN_KEY,
  );

  if (!refresh) {
    clearTokens();
    return;
  }

  try {
    await apiClient.post<{ message: string }>(
      "/accounts/logout/",
      { refresh } satisfies LogoutPayload,
    );
  } finally {
    clearTokens();
  }
}

/**
 * Register a new OpenPLM user.
 */
export function register(
  payload: RegisterPayload,
): Promise<RegisterResponse> {
  return apiClient.post<RegisterResponse>(
    "/accounts/register/",
    payload,
    { requiresAuth: false },
  );
}
