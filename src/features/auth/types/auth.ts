
/**
 * Authenticated OpenPLM user.
 *
 * Matches the current_user Django endpoint.
 */
export interface AuthUser {
  id: number | string;
  email: string;
  name: string;
  status: string;
  date_joined: string;
}

/**
 * Credentials submitted to the login endpoint.
 *
 * SimpleJWT uses the custom User model's
 * USERNAME_FIELD, which is email.
 */
export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * Tokens returned by SimpleJWT.
 */
export interface AuthTokens {
  access: string;
  refresh: string;
}

/**
 * Token refresh request.
 */
export interface RefreshTokenPayload {
  refresh: string;
}

/**
 * SimpleJWT refresh response.
 *
 * A replacement refresh token is optional,
 * depending on Django's rotation settings.
 */
export interface RefreshTokenResponse {
  access: string;
  refresh?: string;
}

/**
 * Logout request.
 */
export interface LogoutPayload {
  refresh: string;
}

/**
 * Registration request.
 */
export interface RegisterPayload {
  email: string;
  name: string;
  password: string;
}

/**
 * Registration response.
 */
export interface RegisterResponse {
  message: string;
  user: AuthUser;
}

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
}
