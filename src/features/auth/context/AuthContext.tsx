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
  clearTokens,
} from "../api/authApi";

import type {
  AuthContextValue,
  AuthUser,
  LoginCredentials,
} from "../types/auth";

import { AUTH_EXPIRED_EVENT } from "../../../services/api/client";
import { API_CONFIG } from "../../../services/api/config";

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

  // Listen for session expiration from the API client.
  useEffect(() => {
    function handleAuthExpired() {
      clearTokens();
      setUser(null);
    }

    window.addEventListener(
      AUTH_EXPIRED_EVENT,
      handleAuthExpired,
    );

    return () => {
      window.removeEventListener(
        AUTH_EXPIRED_EVENT,
        handleAuthExpired,
      );
    };
  }, []);

  // Restore authentication when the application starts.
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
        const currentUser = await getCurrentUser();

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