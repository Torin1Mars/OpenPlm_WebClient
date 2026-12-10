
import {
  createContext,
  useCallback,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

import {
  login as loginRequest,
  logout as logoutRequest,
  getCurrentUser,
  refreshToken,
  clearTokens,
} from "../api/authApi";

import type {
  AuthContextValue,
  AuthUser,
  LoginCredentials,
} from "../types/auth";

import { API_CONFIG } from "../../../services/api/config";
import { ApiError } from "../../../services/api/errors";

export const AuthContext = createContext<
  AuthContextValue | undefined
>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      try {
        await loginRequest(credentials);

        const currentUser = await getCurrentUser();

        setUser(currentUser);
      } catch (error) {
        clearTokens();
        setUser(null);
        throw error;
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      clearTokens();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function initializeAuthentication() {
      const access = localStorage.getItem(
        API_CONFIG.ACCESS_TOKEN_KEY,
      );

      const refresh = localStorage.getItem(
        API_CONFIG.REFRESH_TOKEN_KEY,
      );

      if (!access && !refresh) {
        if (!cancelled) {
          setIsLoading(false);
        }
        return;
      }

      try {
        let currentUser: AuthUser;

        try {
          currentUser = await getCurrentUser();
        } catch (error) {
          if (!(error instanceof ApiError) || error.status !== 401 || !refresh) {
            throw error;
          }

          await refreshToken();
          currentUser = await getCurrentUser();
        }

        if (!cancelled) {
          setUser(currentUser);
        }
      } catch {
        clearTokens();

        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void initializeAuthentication();

    return () => {
      cancelled = true;
    };
  }, []);

  const value: AuthContextValue = {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
